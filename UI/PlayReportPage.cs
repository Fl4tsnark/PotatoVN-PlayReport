using System.Collections.Concurrent;
using System.Runtime.InteropServices.WindowsRuntime;
using System.Text.Json;
using GalgameManager.Models;
using GalgameManager.WinApp.Base.Contracts;
using GalgameManager.WinApp.Base.Contracts.NavigationApi;
using GalgameManager.WinApp.Base.Contracts.NavigationApi.NavigateParameters;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using Microsoft.Web.WebView2.Core;
using PotatoVN.PlayReport.Models;
using PotatoVN.PlayReport.Services;
using Windows.Storage;
using Windows.Storage.Pickers;
using Windows.Storage.Streams;
using Windows.UI;
using WinRT.Interop;

namespace PotatoVN.PlayReport.UI;

public sealed class PlayReportPage : Page
{
    private const string VirtualAppHost = "report.potatovn.local";
    private const string VirtualCoverHost = "covers.potatovn.local";

    private static readonly Color TransparentColor = Color.FromArgb(0, 0, 0, 0);
    private static readonly Color DarkCanvasColor = Color.FromArgb(255, 17, 18, 21);    // #111215
    private static readonly Color LightCanvasColor = Color.FromArgb(255, 245, 246, 248); // #F5F6F8

    private static readonly HashSet<PlayReportPage> ActivePages = new();
    private static readonly object ActivePagesLock = new();

    private static readonly JsonSerializerOptions JsonOpts = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        WriteIndented = false
    };

    private readonly Border _canvasBorder;
    private readonly Grid _rootGrid;
    private readonly Border _statusOverlay;
    private readonly TextBlock _statusText;
    private readonly ProgressRing _loadingRing;
    private WebView2? _webView;
    private FrameworkElement? _windowRootElement;

    private readonly ConcurrentDictionary<string, string> _imageRegistry = new(StringComparer.OrdinalIgnoreCase);
    private List<RawGameSnapshot> _cachedSnapshots = new();
    private string _currentMode = "week";
    private string? _currentAnchor;
    private bool _webInitialized;
    private bool _webReady;
    private bool _initializing;
    private bool _disposed;

    public PlayReportPage()
    {
        HorizontalAlignment = HorizontalAlignment.Stretch;
        VerticalAlignment = VerticalAlignment.Stretch;

        _rootGrid = new Grid
        {
            HorizontalAlignment = HorizontalAlignment.Stretch,
            VerticalAlignment = VerticalAlignment.Stretch
        };

        _loadingRing = new ProgressRing
        {
            Width = 32,
            Height = 32,
            IsActive = true
        };

        _statusText = new TextBlock
        {
            Text = "正在载入游玩报告…",
            FontSize = 13,
            Opacity = 0.72,
            HorizontalAlignment = HorizontalAlignment.Center
        };

        var statusStack = new StackPanel
        {
            Spacing = 12,
            HorizontalAlignment = HorizontalAlignment.Center,
            VerticalAlignment = VerticalAlignment.Center
        };
        statusStack.Children.Add(_loadingRing);
        statusStack.Children.Add(_statusText);

        _statusOverlay = new Border
        {
            HorizontalAlignment = HorizontalAlignment.Stretch,
            VerticalAlignment = VerticalAlignment.Stretch,
            Child = statusStack
        };

        _rootGrid.Children.Add(_statusOverlay);

        _canvasBorder = new Border
        {
            HorizontalAlignment = HorizontalAlignment.Stretch,
            VerticalAlignment = VerticalAlignment.Stretch,
            CornerRadius = new CornerRadius(12),
            BorderThickness = new Thickness(1),
            Margin = new Thickness(0, 0, 0, 16),
            Child = _rootGrid
        };

        Content = _canvasBorder;

        ApplyHostBackgroundBrush();

        Loaded += OnPageLoaded;
        Unloaded += OnPageUnloaded;
        ActualThemeChanged += OnElementThemeChanged;
    }

    internal static void CloseActiveInstances()
    {
        List<PlayReportPage> snapshot;
        lock (ActivePagesLock)
        {
            snapshot = ActivePages.ToList();
            ActivePages.Clear();
        }

        foreach (var page in snapshot)
        {
            page.CleanupWebView();
        }
    }

    private async void OnPageLoaded(object sender, RoutedEventArgs e)
    {
        _disposed = false;
        lock (ActivePagesLock)
        {
            ActivePages.Add(this);
        }

        Plugin.GamesDataChanged -= OnHostGamesDataChanged;
        Plugin.GamesDataChanged += OnHostGamesDataChanged;

        AttachWindowThemeListener();
        ApplyHostBackgroundBrush();

        await EnsureWebViewReadyAsync();
    }

    private void OnPageUnloaded(object sender, RoutedEventArgs e)
    {
        Plugin.GamesDataChanged -= OnHostGamesDataChanged;
        DetachWindowThemeListener();

        lock (ActivePagesLock)
        {
            ActivePages.Remove(this);
        }

        CleanupWebView();
    }

    private void AttachWindowThemeListener()
    {
        DetachWindowThemeListener();
        try
        {
            if (Plugin.HostApi?.GetMainWindow()?.Content is FrameworkElement fe)
            {
                _windowRootElement = fe;
                _windowRootElement.ActualThemeChanged += OnElementThemeChanged;
            }
        }
        catch
        {
            // Ignore window root theme hook failure
        }
    }

    private void DetachWindowThemeListener()
    {
        if (_windowRootElement is not null)
        {
            try
            {
                _windowRootElement.ActualThemeChanged -= OnElementThemeChanged;
            }
            catch
            {
                // Ignore
            }
            _windowRootElement = null;
        }
    }

    private void OnElementThemeChanged(FrameworkElement sender, object args)
    {
        if (_disposed) return;
        ApplyHostBackgroundBrush();
        PushThemeToWeb();
    }

    private bool IsDarkThemeActive()
    {
        ElementTheme theme = ActualTheme;
        if (theme == ElementTheme.Default && _windowRootElement is not null)
        {
            theme = _windowRootElement.ActualTheme;
        }

        if (theme == ElementTheme.Dark) return true;
        if (theme == ElementTheme.Light) return false;

        try
        {
            return Application.Current.RequestedTheme == ApplicationTheme.Dark;
        }
        catch
        {
            return true;
        }
    }

    private Brush ResolveCardStrokeBrush(bool dark)
    {
        try
        {
            if (Application.Current?.Resources is not null &&
                Application.Current.Resources.TryGetValue("CardStrokeColorDefaultBrush", out object? res) &&
                res is Brush themedBrush)
            {
                return themedBrush;
            }
        }
        catch
        {
            // Fall back to WinUI 3 CardStrokeColorDefault equivalents
        }

        return new SolidColorBrush(dark
            ? Color.FromArgb(24, 255, 255, 255)
            : Color.FromArgb(20, 15, 23, 42));
    }

    private void ApplyHostBackgroundBrush()
    {
        bool dark = IsDarkThemeActive();
        Color bg = dark ? DarkCanvasColor : LightCanvasColor;
        Color fg = dark ? Color.FromArgb(255, 232, 234, 240) : Color.FromArgb(255, 28, 32, 40);

        var bgBrush = new SolidColorBrush(bg);
        Background = new SolidColorBrush(TransparentColor);
        _canvasBorder.Background = bgBrush;
        _canvasBorder.BorderBrush = ResolveCardStrokeBrush(dark);
        _rootGrid.Background = bgBrush;
        _statusOverlay.Background = bgBrush;
        _statusText.Foreground = new SolidColorBrush(fg);

        if (_webView is not null)
        {
            try
            {
                _webView.DefaultBackgroundColor = bg;
                if (_webView.CoreWebView2 is not null)
                {
                    _webView.CoreWebView2.Profile.PreferredColorScheme = dark
                        ? CoreWebView2PreferredColorScheme.Dark
                        : CoreWebView2PreferredColorScheme.Light;
                }
            }
            catch
            {
                // Ignore if CoreWebView2 is tearing down
            }
        }
    }

    private async Task EnsureWebViewReadyAsync()
    {
        if (_webInitialized || _initializing || _disposed) return;
        _initializing = true;

        try
        {
            var hostApi = Plugin.HostApi;
            string pluginDir = Plugin.ResolvePluginDirectory(hostApi);
            string webDir = Path.Combine(pluginDir, "web");

            if (!Directory.Exists(webDir) || !File.Exists(Path.Combine(webDir, "index.html")))
            {
                ShowOverlayError($"未找到前端资源目录：{webDir}");
                return;
            }

            // Explicitly specify an MSIX-writable UserDataFolder under LocalState\PluginData\PlayReport\WebView2
            string dataRoot = Plugin.ResolvePluginLocalDataRoot(hostApi);
            string userDataFolder = Path.Combine(dataRoot, "WebView2");
            Directory.CreateDirectory(userDataFolder);

            bool dark = IsDarkThemeActive();
            Color initBg = dark ? DarkCanvasColor : LightCanvasColor;
            var webView = new WebView2
            {
                HorizontalAlignment = HorizontalAlignment.Stretch,
                VerticalAlignment = VerticalAlignment.Stretch,
                DefaultBackgroundColor = initBg,
                Opacity = 0
            };

            _webView = webView;
            _rootGrid.Children.Insert(0, webView);

            CoreWebView2Environment env = await CoreWebView2Environment.CreateWithOptionsAsync(
                browserExecutableFolder: null,
                userDataFolder: userDataFolder,
                options: null);

            if (_disposed) return;

            await webView.EnsureCoreWebView2Async(env);
            if (_disposed || webView.CoreWebView2 is null) return;

            webView.DefaultBackgroundColor = initBg;

            var core = webView.CoreWebView2;
            try
            {
                core.Profile.PreferredColorScheme = dark
                    ? CoreWebView2PreferredColorScheme.Dark
                    : CoreWebView2PreferredColorScheme.Light;
            }
            catch
            {
                // Ignore on older WebView2 runtimes without Profile API
            }
            core.Settings.AreDefaultContextMenusEnabled = false;
            core.Settings.AreDevToolsEnabled = false;
            core.Settings.IsStatusBarEnabled = false;
            core.Settings.IsZoomControlEnabled = false;

            core.SetVirtualHostNameToFolderMapping(
                VirtualAppHost,
                webDir,
                CoreWebView2HostResourceAccessKind.Allow);

            core.AddWebResourceRequestedFilter(
                $"https://{VirtualCoverHost}/*",
                CoreWebView2WebResourceContext.All);

            core.WebResourceRequested += OnWebResourceRequested;
            core.NavigationStarting += OnNavigationStarting;
            core.NewWindowRequested += static (_, args) => args.Handled = true;
            core.WebMessageReceived += OnWebMessageReceived;

            // Pre-extract snapshot before navigation so 'ready' handshake responds instantaneously
            await ReloadSnapshotsAsync();

            string themeParam = dark ? "dark" : "light";
            webView.Source = new Uri($"https://{VirtualAppHost}/index.html?theme={themeParam}");
            _webInitialized = true;
        }
        catch (Exception ex)
        {
            Plugin.SafeLog(Plugin.HostApi, InfoBarSeverity.Error, $"初始化 WebView2 失败: {ex}");
            ShowOverlayError($"初始化视图失败：{ex.Message}");
        }
        finally
        {
            _initializing = false;
        }
    }

    private void ShowOverlayError(string message)
    {
        _loadingRing.IsActive = false;
        _loadingRing.Visibility = Visibility.Collapsed;
        _statusText.Text = message;
        _statusOverlay.Visibility = Visibility.Visible;
    }

    private void OnNavigationStarting(CoreWebView2 sender, CoreWebView2NavigationStartingEventArgs args)
    {
        if (!Uri.TryCreate(args.Uri, UriKind.Absolute, out var uri) ||
            !string.Equals(uri.Host, VirtualAppHost, StringComparison.OrdinalIgnoreCase))
        {
            args.Cancel = true;
        }
    }

    private void OnWebResourceRequested(CoreWebView2 sender, CoreWebView2WebResourceRequestedEventArgs args)
    {
        if (!Uri.TryCreate(args.Request.Uri, UriKind.Absolute, out var uri) ||
            !string.Equals(uri.Host, VirtualCoverHost, StringComparison.OrdinalIgnoreCase))
        {
            return;
        }

        string key = uri.AbsolutePath.Trim('/');
        if (string.IsNullOrEmpty(key) ||
            !_imageRegistry.TryGetValue(key, out string? localPath) ||
            string.IsNullOrWhiteSpace(localPath) ||
            !File.Exists(localPath))
        {
            args.Response = sender.Environment.CreateWebResourceResponse(
                null,
                404,
                "Not Found",
                "Access-Control-Allow-Origin: *");
            return;
        }

        try
        {
            byte[] bytes;
            using (var fs = new FileStream(localPath, FileMode.Open, FileAccess.Read, FileShare.ReadWrite))
            {
                if (fs.Length <= 0 || fs.Length > 32L * 1024 * 1024)
                {
                    args.Response = sender.Environment.CreateWebResourceResponse(
                        null,
                        404,
                        "Not Found",
                        "Access-Control-Allow-Origin: *");
                    return;
                }

                bytes = new byte[fs.Length];
                int offset = 0;
                while (offset < bytes.Length)
                {
                    int read = fs.Read(bytes, offset, bytes.Length - offset);
                    if (read <= 0) break;
                    offset += read;
                }
            }

            var memStream = new MemoryStream(bytes, writable: false);
            IRandomAccessStream winRtStream = memStream.AsRandomAccessStream();
            string mime = GuessImageMimeType(localPath);
            string headers =
                $"Content-Type: {mime}\r\n" +
                "Access-Control-Allow-Origin: *\r\n" +
                "Cache-Control: public, max-age=3600";

            args.Response = sender.Environment.CreateWebResourceResponse(
                winRtStream,
                200,
                "OK",
                headers);
        }
        catch
        {
            args.Response = sender.Environment.CreateWebResourceResponse(
                null,
                500,
                "Internal Error",
                "Access-Control-Allow-Origin: *");
        }
    }

    private async void OnWebMessageReceived(CoreWebView2 sender, CoreWebView2WebMessageReceivedEventArgs args)
    {
        if (_disposed) return;

        string? rawJson = null;
        try
        {
            rawJson = args.WebMessageAsJson;
        }
        catch
        {
            return;
        }

        if (string.IsNullOrWhiteSpace(rawJson)) return;

        try
        {
            using var doc = JsonDocument.Parse(rawJson);
            JsonElement root = doc.RootElement;

            string? type = root.ValueKind == JsonValueKind.String
                ? root.GetString()
                : (root.TryGetProperty("type", out var tp) ? tp.GetString() : null);

            switch (type)
            {
                case "ready":
                    _webReady = true;
                    if (_webView is not null) _webView.Opacity = 1;
                    _loadingRing.IsActive = false;
                    _statusOverlay.Visibility = Visibility.Collapsed;
                    await PushBootstrapPayloadAsync(forceReload: false, preserveView: false);
                    break;

                case "refresh":
                {
                    if (root.TryGetProperty("mode", out var mp) && !string.IsNullOrWhiteSpace(mp.GetString()))
                    {
                        _currentMode = NormalizeHostMode(mp.GetString());
                    }
                    if (root.TryGetProperty("anchor", out var ap) && !string.IsNullOrWhiteSpace(ap.GetString()))
                    {
                        _currentAnchor = ap.GetString();
                    }
                    await PushBootstrapPayloadAsync(forceReload: true, preserveView: true);
                    break;
                }

                case "requestPeriod":
                {
                    string mode = NormalizeHostMode(root.TryGetProperty("mode", out var mp) ? mp.GetString() : "week");
                    string? anchor = root.TryGetProperty("anchor", out var ap) ? ap.GetString() : null;
                    _currentMode = mode;
                    _currentAnchor = anchor;
                    PushPeriodPayload(mode, anchor);
                    break;
                }

                case "savePrefs":
                {
                    string? style = root.TryGetProperty("monthChartStyle", out var sp) ? sp.GetString() : null;
                    if (style is not null &&
                        (string.Equals(style, "bars", StringComparison.OrdinalIgnoreCase) ||
                         string.Equals(style, "calendar", StringComparison.OrdinalIgnoreCase)))
                    {
                        SavePreferences(style.ToLowerInvariant());
                    }
                    break;
                }

                case "openGame":
                {
                    string? idStr = root.TryGetProperty("id", out var ip) ? ip.GetString() : null;
                    if (!string.IsNullOrWhiteSpace(idStr))
                    {
                        OpenGameDetailInHost(idStr);
                    }
                    break;
                }

                case "savePng":
                {
                    string fileName = root.TryGetProperty("fileName", out var fp) && !string.IsNullOrWhiteSpace(fp.GetString())
                        ? fp.GetString()!
                        : $"PotatoVN-游玩报告-{DateTime.Now:yyyyMMdd-HHmmss}.png";
                    string? base64 = root.TryGetProperty("base64", out var bp) ? bp.GetString() : null;
                    if (!string.IsNullOrWhiteSpace(base64))
                    {
                        await SaveExportedPngAsync(fileName, base64);
                    }
                    break;
                }
            }
        }
        catch (Exception ex)
        {
            Plugin.SafeLog(Plugin.HostApi, InfoBarSeverity.Warning, $"处理前端消息异常: {ex.Message}");
        }
    }

    private Task ReloadSnapshotsAsync()
    {
        var hostApi = Plugin.HostApi;
        if (hostApi is null)
        {
            _cachedSnapshots = new List<RawGameSnapshot>();
            return Task.CompletedTask;
        }

        // Read snapshots on UI thread safely since Galgame ObservableObjects live on UI thread
        var tcs = new TaskCompletionSource();
        Plugin.RunOnMainThread(hostApi, () =>
        {
            try
            {
                var snapshots = HostGameExtractor.ExtractFromHost(hostApi);
                RegisterGameImages(snapshots);
                _cachedSnapshots = snapshots;
                tcs.TrySetResult();
            }
            catch (Exception ex)
            {
                tcs.TrySetException(ex);
            }
        });
        return tcs.Task;
    }

    private void RegisterGameImages(IReadOnlyList<RawGameSnapshot> snapshots)
    {
        _imageRegistry.Clear();
        foreach (var g in snapshots)
        {
            string id = g.Uuid.ToString("N");
            if (!string.IsNullOrWhiteSpace(g.CoverImagePath))
            {
                _imageRegistry[$"{id}-cover"] = g.CoverImagePath;
            }
            if (!string.IsNullOrWhiteSpace(g.HeaderImagePath))
            {
                _imageRegistry[$"{id}-header"] = g.HeaderImagePath;
            }
        }
    }

    private async Task PushBootstrapPayloadAsync(bool forceReload, bool preserveView = false)
    {
        if (forceReload || _cachedSnapshots.Count == 0)
        {
            await ReloadSnapshotsAsync();
        }

        string theme = IsDarkThemeActive() ? "dark" : "light";
        DateOnly today = DateOnly.FromDateTime(DateTime.Now);

        var dataset = PlayReportAnalytics.BuildDataset(
            _cachedSnapshots,
            today,
            theme,
            coverUrlBuilder: (uuid, hasCover) => hasCover ? $"https://{VirtualCoverHost}/{uuid:N}-cover" : null,
            headerUrlBuilder: (uuid, hasHeader) => hasHeader ? $"https://{VirtualCoverHost}/{uuid:N}-header" : null);

        string targetMode = preserveView ? NormalizeHostMode(_currentMode) : "week";
        string? targetAnchor = preserveView && !string.IsNullOrWhiteSpace(_currentAnchor)
            ? _currentAnchor
            : ResolveDefaultAnchor(dataset, targetMode);

        var initialView = PlayReportAnalytics.BuildPeriodPayload(
            _cachedSnapshots,
            targetMode,
            targetAnchor,
            today,
            coverUrlBuilder: (uuid, hasCover) => hasCover ? $"https://{VirtualCoverHost}/{uuid:N}-cover" : null,
            headerUrlBuilder: (uuid, hasHeader) => hasHeader ? $"https://{VirtualCoverHost}/{uuid:N}-header" : null);

        _currentMode = initialView.Mode;
        _currentAnchor = initialView.Anchor;

        var prefs = LoadPreferences();

        PostToWeb(new
        {
            type = "bootstrap",
            dataset,
            initialView,
            prefs,
            isRefresh = preserveView
        });
    }

    private void PushPeriodPayload(string mode, string? anchor)
    {
        DateOnly today = DateOnly.FromDateTime(DateTime.Now);
        var payload = PlayReportAnalytics.BuildPeriodPayload(
            _cachedSnapshots,
            mode,
            anchor,
            today,
            coverUrlBuilder: (uuid, hasCover) => hasCover ? $"https://{VirtualCoverHost}/{uuid:N}-cover" : null,
            headerUrlBuilder: (uuid, hasHeader) => hasHeader ? $"https://{VirtualCoverHost}/{uuid:N}-header" : null);

        _currentMode = payload.Mode;
        _currentAnchor = payload.Anchor;

        PostToWeb(new
        {
            type = "periodData",
            view = payload
        });
    }

    private static string NormalizeHostMode(string? mode) => mode?.Trim().ToLowerInvariant() switch
    {
        "month" => "month",
        "year" => "year",
        "overview" => "overview",
        _ => "week"
    };

    private static string ResolveDefaultAnchor(FullReportDatasetDto dataset, string mode) => mode switch
    {
        "month" => dataset.DefaultAnchors.Month,
        "year" => dataset.DefaultAnchors.Year.ToString(System.Globalization.CultureInfo.InvariantCulture),
        "overview" => "all",
        _ => dataset.DefaultAnchors.WeekStart
    };

    private static string ResolvePrefsFilePath()
    {
        return Path.Combine(Plugin.ResolvePluginLocalDataRoot(Plugin.HostApi), "prefs.json");
    }

    private static Dictionary<string, string> LoadPreferences()
    {
        var result = new Dictionary<string, string>(StringComparer.Ordinal);
        try
        {
            string path = ResolvePrefsFilePath();
            if (!File.Exists(path)) return result;

            string json = File.ReadAllText(path);
            using var doc = JsonDocument.Parse(json);
            if (doc.RootElement.ValueKind == JsonValueKind.Object &&
                doc.RootElement.TryGetProperty("monthChartStyle", out var prop))
            {
                string? style = prop.GetString();
                if (style is not null &&
                    (string.Equals(style, "bars", StringComparison.OrdinalIgnoreCase) ||
                     string.Equals(style, "calendar", StringComparison.OrdinalIgnoreCase)))
                {
                    result["monthChartStyle"] = style.ToLowerInvariant();
                }
            }
        }
        catch
        {
            // Corrupted or inaccessible prefs file is safely ignored
        }
        return result;
    }

    private static void SavePreferences(string monthChartStyle)
    {
        try
        {
            string path = ResolvePrefsFilePath();
            string? dir = Path.GetDirectoryName(path);
            if (!string.IsNullOrEmpty(dir))
            {
                Directory.CreateDirectory(dir);
            }

            string payload = JsonSerializer.Serialize(new { monthChartStyle }, JsonOpts);
            string tempPath = path + ".tmp";
            File.WriteAllText(tempPath, payload);
            File.Move(tempPath, path, overwrite: true);
        }
        catch (Exception ex)
        {
            Plugin.SafeLog(Plugin.HostApi, InfoBarSeverity.Warning, $"保存视图偏好失败: {ex.Message}");
        }
    }

    private void PushThemeToWeb()
    {
        if (!_webReady) return;
        PostToWeb(new
        {
            type = "themeChanged",
            theme = IsDarkThemeActive() ? "dark" : "light"
        });
    }

    private void OnHostGamesDataChanged()
    {
        if (_disposed || !_webReady) return;
        DispatcherQueue?.TryEnqueue(async () =>
        {
            if (_disposed || !_webReady) return;
            await PushBootstrapPayloadAsync(forceReload: true, preserveView: true);
        });
    }

    /// <summary>
    /// Navigates to the game's detail page strictly via PotatoVN's public IPotatoVnApi contract.
    /// Zero private reflection is used.
    /// </summary>
    private static void OpenGameDetailInHost(string idString)
    {
        var hostApi = Plugin.HostApi;
        if (hostApi is null || !Guid.TryParse(idString, out Guid targetUuid)) return;

        Plugin.RunOnMainThread(hostApi, () =>
        {
            try
            {
                Galgame? game = hostApi.GetAllGames()?.FirstOrDefault(g => g is not null && g.Uuid == targetUuid);
                if (game is null) return;

                hostApi.NavigateTo(
                    PageEnum.GalgamePage,
                    new GalgamePageNavParameter
                    {
                        Galgame = game,
                        StartGame = false
                    });
            }
            catch (Exception ex)
            {
                Plugin.SafeLog(hostApi, InfoBarSeverity.Warning, $"跳转游戏详情页失败: {ex.Message}");
            }
        });
    }

    /// <summary>
    /// Saves the exported PNG via WinUI 3 FileSavePicker bound with InitializeWithWindow(mainWindowHwnd).
    /// Automatically falls back to local Pictures / Downloads directory if picker initialization or write fails.
    /// </summary>
    private async Task SaveExportedPngAsync(string rawFileName, string base64Payload)
    {
        byte[] pngBytes;
        try
        {
            int commaIdx = base64Payload.IndexOf(',');
            string pureBase64 = commaIdx >= 0 ? base64Payload[(commaIdx + 1)..] : base64Payload;
            pngBytes = Convert.FromBase64String(pureBase64);
        }
        catch (Exception ex)
        {
            PostToWeb(new { type = "exportResult", status = "error", message = $"图像编码解析失败：{ex.Message}" });
            return;
        }

        string safeFileName = SanitizeFileName(rawFileName);
        if (!safeFileName.EndsWith(".png", StringComparison.OrdinalIgnoreCase))
        {
            safeFileName += ".png";
        }

        var hostApi = Plugin.HostApi;

        try
        {
            Window? mainWindow = hostApi?.GetMainWindow();
            IntPtr hwnd = mainWindow is not null ? WindowNative.GetWindowHandle(mainWindow) : IntPtr.Zero;
            if (hwnd == IntPtr.Zero)
            {
                throw new InvalidOperationException("无法获取宿主主窗口句柄。");
            }

            var picker = new FileSavePicker
            {
                SuggestedStartLocation = PickerLocationId.PicturesLibrary,
                SuggestedFileName = Path.GetFileNameWithoutExtension(safeFileName),
                DefaultFileExtension = ".png"
            };
            picker.FileTypeChoices.Add("PNG 高清长图", new List<string> { ".png" });
            InitializeWithWindow.Initialize(picker, hwnd);

            StorageFile? targetFile = await picker.PickSaveFileAsync();
            if (targetFile is null)
            {
                // User explicitly cancelled the dialog
                PostToWeb(new { type = "exportResult", status = "cancelled" });
                return;
            }

            await WriteBytesToStorageFileAsync(targetFile, pngBytes);

            hostApi?.Info(InfoBarSeverity.Success, "总结长图已保存", $"已导出至：{targetFile.Path}", 4200);
            PostToWeb(new { type = "exportResult", status = "saved", path = targetFile.Path });
        }
        catch (Exception pickerEx)
        {
            Plugin.SafeLog(hostApi, InfoBarSeverity.Warning, $"FileSavePicker 保存失败，启用本地目录兜底: {pickerEx.Message}");
            await SaveToFallbackDirectoryAsync(hostApi, safeFileName, pngBytes);
        }
    }

    private static async Task WriteBytesToStorageFileAsync(StorageFile file, byte[] bytes)
    {
        if (!string.IsNullOrWhiteSpace(file.Path))
        {
            await File.WriteAllBytesAsync(file.Path, bytes);
            return;
        }

        await FileIO.WriteBytesAsync(file, bytes);
    }

    private async Task SaveToFallbackDirectoryAsync(IPotatoVnApi? hostApi, string safeFileName, byte[] pngBytes)
    {
        var candidateDirs = new List<string>();

        string pictures = Environment.GetFolderPath(Environment.SpecialFolder.MyPictures);
        if (!string.IsNullOrWhiteSpace(pictures))
        {
            candidateDirs.Add(Path.Combine(pictures, "PotatoVN 游玩报告"));
        }

        string userProfile = Environment.GetFolderPath(Environment.SpecialFolder.UserProfile);
        if (!string.IsNullOrWhiteSpace(userProfile))
        {
            candidateDirs.Add(Path.Combine(userProfile, "Downloads", "PotatoVN 游玩报告"));
        }

        candidateDirs.Add(Path.Combine(Plugin.ResolvePluginLocalDataRoot(hostApi), "Exports"));

        Exception? lastErr = null;
        foreach (string dir in candidateDirs)
        {
            try
            {
                Directory.CreateDirectory(dir);
                string finalPath = EnsureUniqueFilePath(dir, safeFileName);
                await File.WriteAllBytesAsync(finalPath, pngBytes);

                hostApi?.Info(
                    InfoBarSeverity.Success,
                    "已自动保存总结长图",
                    $"已兜底保存至：{finalPath}",
                    5500);

                PostToWeb(new { type = "exportResult", status = "fallback", path = finalPath });
                return;
            }
            catch (Exception ex)
            {
                lastErr = ex;
            }
        }

        string errMsg = lastErr?.Message ?? "未知写入错误";
        hostApi?.Info(InfoBarSeverity.Error, "导出长图失败", errMsg, 5000);
        PostToWeb(new { type = "exportResult", status = "error", message = errMsg });
    }

    private static string EnsureUniqueFilePath(string dir, string fileName)
    {
        string full = Path.Combine(dir, fileName);
        if (!File.Exists(full)) return full;

        string stem = Path.GetFileNameWithoutExtension(fileName);
        string ext = Path.GetExtension(fileName);
        for (int i = 1; i <= 999; i++)
        {
            string candidate = Path.Combine(dir, $"{stem} ({i}){ext}");
            if (!File.Exists(candidate)) return candidate;
        }

        return Path.Combine(dir, $"{stem}-{Guid.NewGuid():N[..6]}{ext}");
    }

    private static string SanitizeFileName(string name)
    {
        char[] invalid = Path.GetInvalidFileNameChars();
        var chars = name.Trim().Select(c => invalid.Contains(c) ? '-' : c).ToArray();
        string cleaned = new string(chars).Trim();
        return string.IsNullOrWhiteSpace(cleaned) ? "PotatoVN-PlayReport.png" : cleaned;
    }

    private static string GuessImageMimeType(string path)
    {
        return Path.GetExtension(path).ToLowerInvariant() switch
        {
            ".png" => "image/png",
            ".webp" => "image/webp",
            ".gif" => "image/gif",
            ".bmp" => "image/bmp",
            ".svg" => "image/svg+xml",
            _ => "image/jpeg"
        };
    }

    private void PostToWeb(object payload)
    {
        if (_disposed || _webView?.CoreWebView2 is null) return;
        try
        {
            string json = JsonSerializer.Serialize(payload, JsonOpts);
            _webView.CoreWebView2.PostWebMessageAsJson(json);
        }
        catch (Exception ex)
        {
            Plugin.SafeLog(Plugin.HostApi, InfoBarSeverity.Warning, $"发送消息至 WebView2 失败: {ex.Message}");
        }
    }

    private void CleanupWebView()
    {
        _disposed = true;
        _webReady = false;
        _webInitialized = false;

        if (_webView is not null)
        {
            try
            {
                if (_webView.CoreWebView2 is not null)
                {
                    _webView.CoreWebView2.WebResourceRequested -= OnWebResourceRequested;
                    _webView.CoreWebView2.NavigationStarting -= OnNavigationStarting;
                    _webView.CoreWebView2.WebMessageReceived -= OnWebMessageReceived;
                }
            }
            catch
            {
                // Ignore event unhook errors
            }

            try
            {
                _rootGrid.Children.Remove(_webView);
                _webView.Close();
            }
            catch
            {
                // Ignore WebView2 close errors
            }

            _webView = null;
        }
    }
}
