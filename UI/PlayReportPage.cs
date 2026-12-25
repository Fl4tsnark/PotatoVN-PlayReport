using System.Text.Json;
using GalgameManager.Models;
using GalgameManager.WinApp.Base.Contracts.NavigationApi;
using GalgameManager.WinApp.Base.Contracts.NavigationApi.NavigateParameters;
using GalgameManager.WinApp.Base.Models;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Controls.Primitives;
using Microsoft.UI.Xaml.Media;
using PotatoVN.PlayReport.Models;
using PotatoVN.PlayReport.Services;
using PotatoVN.PlayReport.UI.Native;

namespace PotatoVN.PlayReport.UI;

public sealed class PlayReportPage : Page
{
    private static readonly HashSet<PlayReportPage> ActivePages = new();
    private static readonly object ActivePagesLock = new();

    private readonly Grid _root;
    private readonly SelectorBar _selectorBar;
    private readonly Grid _periodStrip;
    private readonly Button _periodPickerButton;
    private readonly TextBlock _periodTitle;
    private readonly TextBlock _periodSubtitle;
    private readonly Button _previousButton;
    private readonly Button _nextButton;
    private readonly Button _todayButton;
    private readonly Button _exportButton;
    private readonly Canvas _exportStageCanvas = new()
    {
        IsHitTestVisible = false, Width = 0, Height = 0,
        HorizontalAlignment = HorizontalAlignment.Left, VerticalAlignment = VerticalAlignment.Top
    };
    private bool _exporting;
    private readonly ScrollViewer _scrollViewer;
    private readonly StackPanel _contentPanel;
    private readonly Grid _loadingGrid;
    private List<RawGameSnapshot> _cachedSnapshots = new();
    private PeriodViewPayloadDto? _lastPayload;
    private FrameworkElement? _windowRootElement;
    private string _currentMode = "week";
    private string _currentAnchor = string.Empty;
    private string _monthChartStyle = "bars";
    private bool _expandedRanking;
    private string? _earliestPlayDate;
    private string? _latestPlayDate;
    private bool _isLoaded;
    private bool _disposed;
    private string? _programmaticModeSelection;

    public PlayReportPage()
    {
        Background = null;

        _root = new Grid { Background = null };
        _root.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
        _root.RowDefinitions.Add(new RowDefinition { Height = new GridLength(1, GridUnitType.Star) });

        var header = new Grid { Margin = new Thickness(0, 0, 0, 12) };
        header.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
        header.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
        header.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        header.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        header.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        _selectorBar = CreateSelectorBar();
        header.Children.Add(_selectorBar);
        _exportButton = NativeUiFactory.ActionButton("导出长图", "\uE896");
        _exportButton.VerticalAlignment = VerticalAlignment.Center;
        _exportButton.IsEnabled = false;
        _exportButton.Click += OnExportClick;
        Grid.SetColumn(_exportButton, 2);
        header.Children.Add(_exportButton);
        NativeUiFactory.Place(_root, header, 0);

        (_periodStrip, _periodPickerButton, _periodTitle, _periodSubtitle, _previousButton, _nextButton, _todayButton) = CreatePeriodStrip();
        NativeUiFactory.Place(header, _periodStrip, 1);
        header.SizeChanged += (_, args) =>
        {
            bool narrow = args.NewSize.Width < 840;
            if (narrow == (Grid.GetRow(_periodStrip) == 1)) return;
            Grid.SetRow(_periodStrip, narrow ? 1 : 0);
            Grid.SetColumn(_periodStrip, narrow ? 0 : 1);
            Grid.SetColumnSpan(_periodStrip, narrow ? 3 : 1);
            _periodStrip.Margin = narrow ? new Thickness(0, 8, 0, 0) : new Thickness(16, 0, 12, 0);
        };

        _contentPanel = new StackPanel { Spacing = 14 };
        _scrollViewer = new ScrollViewer
        {
            Background = null,
            VerticalScrollBarVisibility = ScrollBarVisibility.Auto,
            HorizontalScrollBarVisibility = ScrollBarVisibility.Disabled,
            Padding = new Thickness(0, 4, 12, 24),
            Content = _contentPanel
        };

        _loadingGrid = new Grid { Background = null, Visibility = Visibility.Collapsed };
        var loadingContent = new StackPanel { Spacing = 12, HorizontalAlignment = HorizontalAlignment.Center, VerticalAlignment = VerticalAlignment.Center };
        loadingContent.Children.Add(new ProgressRing { IsActive = true, Width = 30, Height = 30 });
        loadingContent.Children.Add(NativeUiFactory.Text("正在整理游玩数据…", 13, "TextFillColorSecondaryBrush"));
        _loadingGrid.Children.Add(loadingContent);
        var contentHost = new Grid { Background = null };
        contentHost.Children.Add(_scrollViewer);
        contentHost.Children.Add(_loadingGrid);
        NativeUiFactory.Place(_root, contentHost, 0, 1);

        _root.Children.Add(_exportStageCanvas);
        Content = _root;
        _selectorBar.SelectionChanged += OnSelectionChanged;
        _periodPickerButton.Click += OnPeriodPickerClick;
        _previousButton.Click += (_, _) => NavigatePeriod(_currentMode, _lastPayload?.PrevAnchor);
        _nextButton.Click += (_, _) => NavigatePeriod(_currentMode, _lastPayload?.NextAnchor);
        _todayButton.Click += (_, _) => NavigatePeriod(_currentMode, null);
        Loaded += OnPageLoaded;
        Unloaded += OnPageUnloaded;
        ActualThemeChanged += OnThemeChanged;
    }

    internal static void CloseActiveInstances()
    {
        List<PlayReportPage> pages;
        lock (ActivePagesLock)
        {
            pages = ActivePages.ToList();
            ActivePages.Clear();
        }

        foreach (var page in pages) page.Cleanup();
    }

    private static SelectorBar CreateSelectorBar()
    {
        var selector = new SelectorBar();
        selector.Items.Add(new SelectorBarItem { Text = "周报", Tag = "week", IsSelected = true });
        selector.Items.Add(new SelectorBarItem { Text = "月报", Tag = "month" });
        selector.Items.Add(new SelectorBarItem { Text = "年报", Tag = "year" });
        selector.Items.Add(new SelectorBarItem { Text = "总览", Tag = "overview" });
        return selector;
    }

    private static (Grid Strip, Button PickerButton, TextBlock Title, TextBlock Subtitle, Button Previous, Button Next, Button Today) CreatePeriodStrip()
    {
        var strip = new Grid
        {
            ColumnSpacing = 8,
            HorizontalAlignment = HorizontalAlignment.Left,
            VerticalAlignment = VerticalAlignment.Center,
            Margin = new Thickness(16, 0, 12, 0),
            Visibility = Visibility.Collapsed
        };
        strip.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        strip.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(184) });
        strip.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        strip.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        static Button IconButton(string glyph) => NativeUiFactory.StyleSubtleButton(new Button
        {
            Content = new FontIcon { Glyph = glyph, FontSize = 12 }, MinWidth = 32,
            Padding = new Thickness(8, 6, 8, 6), VerticalAlignment = VerticalAlignment.Center
        });
        var previous = IconButton("\uE76B");
        var next = IconButton("\uE76C");
        var title = NativeUiFactory.Line(string.Empty, 14, NativeUiFactory.Primary, true);
        title.HorizontalAlignment = HorizontalAlignment.Stretch;
        title.TextAlignment = TextAlignment.Center;
        var subtitle = NativeUiFactory.Line(string.Empty, 11);
        subtitle.HorizontalAlignment = HorizontalAlignment.Stretch;
        subtitle.TextAlignment = TextAlignment.Center;
        var labels = new StackPanel
        {
            Spacing = 1,
            VerticalAlignment = VerticalAlignment.Center,
            HorizontalAlignment = HorizontalAlignment.Center
        };
        labels.Children.Add(title);
        labels.Children.Add(subtitle);
        var pickerButton = NativeUiFactory.StyleSubtleButton(new Button
        {
            Content = labels,
            Padding = new Thickness(10, 4, 10, 4),
            HorizontalAlignment = HorizontalAlignment.Stretch,
            HorizontalContentAlignment = HorizontalAlignment.Center,
            VerticalAlignment = VerticalAlignment.Center
        });
        ToolTipService.SetToolTip(pickerButton, "点击选择日期快速跳转");
        var today = IconButton("\uE72C");
        Grid.SetColumn(previous, 0);
        Grid.SetColumn(pickerButton, 1);
        Grid.SetColumn(next, 2);
        Grid.SetColumn(today, 3);
        strip.Children.Add(previous);
        strip.Children.Add(pickerButton);
        strip.Children.Add(next);
        strip.Children.Add(today);
        return (strip, pickerButton, title, subtitle, previous, next, today);
    }

    private async void OnPageLoaded(object sender, RoutedEventArgs e)
    {
        if (_disposed) return;
        lock (ActivePagesLock) ActivePages.Add(this);
        Plugin.GamesDataChanged -= OnHostGamesDataChanged;
        Plugin.GamesDataChanged += OnHostGamesDataChanged;
        AttachWindowThemeListener();
        ApplyCurrentTheme();
        _monthChartStyle = LoadChartStyle();
        _isLoaded = true;
        _loadingGrid.Visibility = Visibility.Visible;
        _scrollViewer.Visibility = Visibility.Collapsed;
        await Task.Yield();
        if (!_isLoaded || _disposed) return;
        RefreshData(preserveView: false);
    }

    private void OnPageUnloaded(object sender, RoutedEventArgs e)
    {
        Cleanup(permanently: false);
    }

    private void Cleanup(bool permanently = true)
    {
        if (_disposed || !_isLoaded && permanently) return;
        _isLoaded = false;
        Plugin.GamesDataChanged -= OnHostGamesDataChanged;
        DetachWindowThemeListener();
        lock (ActivePagesLock) ActivePages.Remove(this);
        _disposed = permanently;
    }

    private void AttachWindowThemeListener()
    {
        DetachWindowThemeListener();
        try
        {
            if (Plugin.HostApi?.GetMainWindow()?.Content is FrameworkElement root)
            {
                _windowRootElement = root;
                _windowRootElement.ActualThemeChanged += OnThemeChanged;
            }
        }
        catch
        {
        }
    }

    private void DetachWindowThemeListener()
    {
        if (_windowRootElement is not null) _windowRootElement.ActualThemeChanged -= OnThemeChanged;
        _windowRootElement = null;
    }

    private void OnThemeChanged(FrameworkElement sender, object args)
    {
        ApplyCurrentTheme();
        if (_isLoaded && !_disposed) RenderContent();
    }

    private void ApplyCurrentTheme()
    {
        ElementTheme theme = _windowRootElement?.ActualTheme is ElementTheme.Default or null
            ? ActualTheme
            : _windowRootElement.ActualTheme;
        NativeTheme.SetCurrentTheme(theme);
        _periodTitle.Foreground = NativeTheme.GetBrush(this, NativeUiFactory.Primary);
        _periodSubtitle.Foreground = NativeTheme.GetBrush(this, NativeUiFactory.Secondary);
    }

    private void OnSelectionChanged(SelectorBar sender, SelectorBarSelectionChangedEventArgs args)
    {
        if (_programmaticModeSelection is not null && sender.SelectedItem is SelectorBarItem programmaticItem &&
            string.Equals(programmaticItem.Tag as string, _programmaticModeSelection, StringComparison.Ordinal))
        {
            _programmaticModeSelection = null;
            return;
        }
        if (sender.SelectedItem is not SelectorBarItem item || item.Tag is not string mode) return;
        if (_currentMode == mode) return;
        _currentMode = mode;
        _currentAnchor = string.Empty;
        RenderCurrentView();
    }

    private void OnHostGamesDataChanged()
    {
        if (!_isLoaded || _disposed) return;
        DispatcherQueue?.TryEnqueue(() =>
        {
            if (_isLoaded && !_disposed) RefreshData(preserveView: true);
        });
    }

    private void RefreshData(bool preserveView)
    {
        if (_disposed) return;
        var hostApi = Plugin.HostApi;
        if (hostApi is null)
        {
            _cachedSnapshots = new List<RawGameSnapshot>();
            RenderCurrentView();
            _loadingGrid.Visibility = Visibility.Collapsed;
            _scrollViewer.Visibility = Visibility.Visible;
            return;
        }

        _loadingGrid.Visibility = Visibility.Visible;
        _scrollViewer.Visibility = Visibility.Collapsed;
        try
        {
            var snapshots = HostGameExtractor.ExtractFromHost(hostApi);
            _cachedSnapshots = snapshots;
            if (!preserveView)
            {
                _currentMode = "week";
                _currentAnchor = string.Empty;
                SelectMode("week");
            }
            RenderCurrentView();
        }
        catch (Exception ex)
        {
            Plugin.SafeLog(hostApi, InfoBarSeverity.Warning, $"整理游玩数据失败: {ex.Message}");
        }
        finally
        {
            _loadingGrid.Visibility = Visibility.Collapsed;
            _scrollViewer.Visibility = Visibility.Visible;
        }
    }

    private void RenderCurrentView()
    {
        if (_disposed) return;
        var (coverMap, headerMap) = BuildImageMaps();
        DateOnly today = DateOnly.FromDateTime(DateTime.Now);
        var dataset = PlayReportAnalytics.BuildDataset(
            _cachedSnapshots,
            today,
            NativeTheme.CurrentTheme == ElementTheme.Dark ? "dark" : "light",
            coverUrlBuilder: (id, hasPath) => hasPath && coverMap.TryGetValue(id, out var path) ? path : null,
            headerUrlBuilder: (id, hasPath) => hasPath && headerMap.TryGetValue(id, out var path) ? path : null);

        if (_currentMode is "week" or "month" or "year" && string.IsNullOrWhiteSpace(_currentAnchor))
        {
            _currentAnchor = _currentMode switch
            {
                "week" => dataset.DefaultAnchors.WeekStart,
                "month" => dataset.DefaultAnchors.Month,
                "year" => dataset.DefaultAnchors.Year.ToString(),
                _ => string.Empty
            };
        }
        if (string.IsNullOrWhiteSpace(_currentMode)) _currentMode = "week";
        var payload = PlayReportAnalytics.BuildPeriodPayload(
            _cachedSnapshots,
            _currentMode,
            _currentMode == "overview" ? "all" : _currentAnchor,
            today,
            coverUrlBuilder: (id, hasPath) => hasPath && coverMap.TryGetValue(id, out var path) ? path : null,
            headerUrlBuilder: (id, hasPath) => hasPath && headerMap.TryGetValue(id, out var path) ? path : null);

        bool changed = _lastPayload?.Mode != payload.Mode || _lastPayload.Anchor != payload.Anchor;
        if (changed) _expandedRanking = false;
        _earliestPlayDate = dataset.LibrarySummary.EarliestPlayDate;
        _latestPlayDate = dataset.LibrarySummary.LatestPlayDate;
        _lastPayload = payload;
        _currentMode = payload.Mode;
        _currentAnchor = payload.Anchor;
        UpdatePeriodStrip(payload);
        _exportButton.IsEnabled = CanExport;
        RenderContent(resetScroll: changed);
    }

    private void RenderContent(bool resetScroll = false)
    {
        if (_lastPayload is not { } payload) return;
        double offset = resetScroll ? 0 : _scrollViewer.VerticalOffset;
        var kpis = NativeUiFactory.BuildKpiStrip(payload);
        UIElement view = payload.Kpi.TotalMinutes <= 0 || payload.Mode == "overview" && payload.Overview is null
            ? NativeUiFactory.EmptyStateCard(payload, _latestPlayDate, NavigatePeriod)
            : payload.Mode switch
        {
            "month" => NativeMonthView.Build(payload, _expandedRanking, ToggleRanking, OpenGameDetailInHost, NavigatePeriod, _monthChartStyle, ChangeChartStyle),
            "year" => NativeYearView.Build(payload, _expandedRanking, ToggleRanking, OpenGameDetailInHost, NavigatePeriod),
            "overview" => NativeOverviewView.Build(payload, _expandedRanking, ToggleRanking, OpenGameDetailInHost, NavigatePeriod),
            _ => NativeWeekView.Build(payload, _expandedRanking, ToggleRanking, OpenGameDetailInHost)
        };
        _contentPanel.Children.Clear();
        _contentPanel.Children.Add(kpis);
        _contentPanel.Children.Add(view);
        DispatcherQueue.TryEnqueue(() =>
        {
            if (_isLoaded && !_disposed && _contentPanel.Children.Contains(view))
                _scrollViewer.ChangeView(null, offset, null, true);
        });
    }

    private (Dictionary<Guid, string?> Covers, Dictionary<Guid, string?> Headers) BuildImageMaps()
    {
        var covers = new Dictionary<Guid, string?>();
        var headers = new Dictionary<Guid, string?>();
        foreach (var game in _cachedSnapshots)
        {
            covers[game.Uuid] = game.CoverImagePath;
            headers[game.Uuid] = game.HeaderImagePath;
        }
        return (covers, headers);
    }

    private void UpdatePeriodStrip(PeriodViewPayloadDto payload)
    {
        bool isPeriodView = payload.Mode != "overview";
        _periodStrip.Visibility = Visibility.Visible;
        _periodTitle.Text = payload.PeriodTitle;
        _periodSubtitle.Text = payload.PeriodSubtitle;
        _periodPickerButton.IsHitTestVisible = isPeriodView;
        _periodPickerButton.IsTabStop = isPeriodView;
        if (!isPeriodView)
        {
            _previousButton.IsEnabled = false;
            _nextButton.IsEnabled = false;
            _todayButton.IsEnabled = false;
            ToolTipService.SetToolTip(_previousButton, null);
            ToolTipService.SetToolTip(_nextButton, null);
            ToolTipService.SetToolTip(_todayButton, null);
            ToolTipService.SetToolTip(_periodPickerButton, null);
            return;
        }
        _previousButton.IsEnabled = !string.IsNullOrWhiteSpace(payload.PrevAnchor);
        _nextButton.IsEnabled = payload.CanGoNext;
        string prevTip = payload.Mode switch { "week" => "上一周", "year" => "上一年", _ => "上一月" };
        string nextTip = payload.Mode switch { "week" => "下一周", "year" => "下一年", _ => "下一月" };
        string todayTip = payload.Mode switch { "week" => "回到本周", "year" => "回到今年", _ => "回到本月" };
        ToolTipService.SetToolTip(_previousButton, prevTip);
        ToolTipService.SetToolTip(_nextButton, nextTip);
        ToolTipService.SetToolTip(_todayButton, todayTip);
        Microsoft.UI.Xaml.Automation.AutomationProperties.SetName(_todayButton, todayTip);
        _todayButton.IsEnabled = !payload.IsCurrentPeriod;
        ToolTipService.SetToolTip(_periodPickerButton, payload.Mode switch
        {
            "week" => "点击打开日历按周跳转",
            "year" => "点击打开日历选择年份",
            _ => "点击打开日历选择月份"
        });
    }

    private void OnPeriodPickerClick(object sender, RoutedEventArgs args)
    {
        if (_lastPayload is not { } payload || payload.Mode == "overview") return;
        DateOnly today = DateOnly.FromDateTime(DateTime.Now);
        DateOnly current = ParseAnchorDate(payload.Mode, payload.Anchor, payload.IsCurrentPeriod, today);
        int minYear = Math.Min(today.Year - 10, current.Year);
        if (_earliestPlayDate is { Length: >= 4 } earliest && int.TryParse(earliest[..4], out int earliestYear))
            minYear = Math.Min(minYear, earliestYear);

        NativePeriodPickerFlyout.Show(_periodPickerButton, payload.Mode, current, today, minYear, _cachedSnapshots, NavigatePeriod);
    }

    private static DateOnly ParseAnchorDate(string mode, string anchor, bool isCurrentPeriod, DateOnly today)
    {
        if (isCurrentPeriod) return today;
        if (mode == "week" && DateOnly.TryParse(anchor, out var weekStart)) return weekStart;
        if (mode == "month" && DateOnly.TryParse(anchor + "-01", out var monthStart)) return monthStart;
        if (mode == "year" && int.TryParse(anchor, out int year) && year is >= 1900 and <= 2100) return new DateOnly(year, 1, 1);
        return today;
    }

    private void NavigatePeriod(string mode, string? anchor)
    {
        _currentMode = mode;
        _currentAnchor = anchor ?? string.Empty;
        SelectMode(mode);
        RenderCurrentView();
    }

    private void SelectMode(string mode)
    {
        var selected = _selectorBar.Items.OfType<SelectorBarItem>().FirstOrDefault(item => string.Equals(item.Tag as string, mode, StringComparison.Ordinal));
        if (selected is not null && _selectorBar.SelectedItem != selected)
        {
            _programmaticModeSelection = mode;
            _selectorBar.SelectedItem = selected;
            if (_selectorBar.SelectedItem == selected) _programmaticModeSelection = null;
        }
    }

    private bool CanExport => !_exporting && _lastPayload is { Kpi.TotalMinutes: > 0, Games.Count: > 0 };

    private async void OnExportClick(object sender, RoutedEventArgs args)
    {
        if (!CanExport || _lastPayload is null) return;
        _exporting = true;
        _exportButton.IsEnabled = false;
        var original = _exportButton.Content;
        try
        {
            _exportButton.Content = "导出中…";
            await NativePosterExporter.ExportAsync(this, _exportStageCanvas, _lastPayload, _monthChartStyle, Plugin.HostApi);
        }
        catch (Exception ex)
        {
            Plugin.SafeLog(Plugin.HostApi, InfoBarSeverity.Error, $"长图导出失败：{ex}");
            Plugin.HostApi?.Info(InfoBarSeverity.Error, "长图导出失败", ex.Message, 4500);
        }
        finally
        {
            _exporting = false;
            _exportButton.Content = original;
            _exportButton.IsEnabled = CanExport;
        }
    }

    private void ToggleRanking()
    {
        _expandedRanking = !_expandedRanking;
        RenderContent();
    }

    private static string PreferencesPath => Path.Combine(Plugin.ResolvePluginLocalDataRoot(Plugin.HostApi), "prefs.json");

    private static string LoadChartStyle()
    {
        try
        {
            string path = PreferencesPath;
            if (!File.Exists(path)) return "bars";
            using var document = JsonDocument.Parse(File.ReadAllText(path));
            if (document.RootElement.ValueKind == JsonValueKind.Object && document.RootElement.TryGetProperty("monthChartStyle", out var style)
                && style.ValueKind == JsonValueKind.String && style.GetString() == "calendar") return "calendar";
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or JsonException)
        {
            Plugin.SafeLog(Plugin.HostApi, InfoBarSeverity.Warning, $"读取月报图表偏好失败: {ex.Message}");
        }
        return "bars";
    }

    private void ChangeChartStyle(string style)
    {
        if (style is not ("bars" or "calendar") || _monthChartStyle == style) return;
        _monthChartStyle = style;
        try
        {
            string path = PreferencesPath;
            Directory.CreateDirectory(Path.GetDirectoryName(path)!);
            string temporary = $"{path}.{Guid.NewGuid():N}.tmp";
            try
            {
                File.WriteAllText(temporary, JsonSerializer.Serialize(new { monthChartStyle = style }));
                File.Move(temporary, path, overwrite: true);
            }
            finally
            {
                if (File.Exists(temporary)) File.Delete(temporary);
            }
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
        {
            Plugin.SafeLog(Plugin.HostApi, InfoBarSeverity.Warning, $"保存月报图表偏好失败: {ex.Message}");
        }
        RenderContent();
    }

    private static void OpenGameDetailInHost(string idString)
    {
        var hostApi = Plugin.HostApi;
        if (hostApi is null || !Guid.TryParse(idString, out var targetUuid)) return;
        Plugin.RunOnMainThread(hostApi, () =>
        {
            try
            {
                Galgame? game = hostApi.GetAllGames()?.FirstOrDefault(candidate => candidate is not null && candidate.Uuid == targetUuid);
                if (game is null) return;
                hostApi.NavigateTo(PageEnum.GalgamePage, new GalgamePageNavParameter { Galgame = game, StartGame = false });
            }
            catch (Exception ex)
            {
                Plugin.SafeLog(hostApi, InfoBarSeverity.Warning, $"跳转游戏详情页失败: {ex.Message}");
            }
        });
    }
}
