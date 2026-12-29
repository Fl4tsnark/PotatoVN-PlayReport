using System.Runtime.Versioning;
using CommunityToolkit.Mvvm.Messaging;
using GalgameManager.WinApp.Base.Contracts;
using GalgameManager.WinApp.Base.Models;
using GalgameManager.WinApp.Base.Models.Msgs;
using GalgameManager.WinApp.Base.Models.Plugin;
using Microsoft.UI.Xaml.Controls;
using PotatoVN.PlayReport.UI;
using Windows.Storage;

#if !WINDOWS
[assembly: SupportedOSPlatform("windows10.0.19041.0")]
#endif

namespace PotatoVN.PlayReport;

public sealed class Plugin : IPlugin
{
    public static readonly Guid PluginId = new("dd9f9059-c2a6-46b2-ae96-d934801a4393");
    public const string SidebarButtonId = "potatovn-play-report-v1";
    public const string PluginStoreName = "游玩报告 · 周/月/年/总览";
    public const string PluginDisplayName = "游玩报告";
    public const string SidebarButtonText = "统计";

    internal static IPotatoVnApi? HostApi { get; private set; }
    internal static string PluginRootPath { get; private set; } = string.Empty;
    internal static event Action? GamesDataChanged;

    private readonly object _recipientToken = new();

    public PluginInfo Info { get; } = new()
    {
        Id = PluginId,
        Name = PluginStoreName,
        Description = "可视化回顾你的 Galgame 游玩足迹与偏好画像，支持一键导出高清总结长图。"
    };

    public Task InitializeAsync(IPotatoVnApi hostApi)
    {
        ArgumentNullException.ThrowIfNull(hostApi);
        HostApi = hostApi;
        PluginRootPath = ResolvePluginDirectory(hostApi);

        try
        {
            hostApi.Messenger?.Register<GalgamePlayedMessage>(
                _recipientToken,
                static (_, _) => NotifyGamesDataChanged());
            hostApi.Messenger?.Register<GalgameStoppedMessage>(
                _recipientToken,
                static (_, _) => NotifyGamesDataChanged());
        }
        catch (Exception ex)
        {
            SafeLog(hostApi, InfoBarSeverity.Warning, $"注册游玩状态监听失败: {ex.Message}");
        }

        // InitializeAsync executes on a background thread in PotatoVN's PluginService.
        // All UI/sidebar registration MUST be marshaled onto the main UI thread.
        RunOnMainThread(hostApi, () =>
        {
            try
            {
                var sidebarButton = new SidebarButtonInfo
                {
                    Id = SidebarButtonId,
                    Text = SidebarButtonText,
                    Placement = SidebarButtonPlacement.Menu,
                    FluentGlyph = "&#xE9F9;",
                    FallbackGlyph = "\uE9F9"
                };

                hostApi.RegisterSidebarButton(sidebarButton, () =>
                {
                    NavigateToReportPage(hostApi);
                    return Task.CompletedTask;
                });
            }
            catch (Exception ex)
            {
                SafeLog(hostApi, InfoBarSeverity.Error, $"注册侧边栏入口失败: {ex.Message}");
            }
        });

        return Task.CompletedTask;
    }

    public Task OnUninstallAsync(bool deleteData, Action<TimeSpan> extendWaitHandler, CancellationToken cts)
    {
        if (cts.IsCancellationRequested) return Task.FromCanceled(cts);

        var hostApi = HostApi;
        if (hostApi is not null)
        {
            try
            {
                hostApi.Messenger?.UnregisterAll(_recipientToken);
            }
            catch
            {
                // Ignore messenger unregister errors during shutdown
            }

            RunOnMainThread(hostApi, () =>
            {
                try
                {
                    PlayReportPage.CloseActiveInstances();
                    hostApi.UnregisterSidebarButton(SidebarButtonId);
                }
                catch
                {
                    // Ignore UI teardown errors during uninstall
                }
            });
        }

        if (deleteData)
        {
            try
            {
                string userDataRoot = ResolvePluginLocalDataRoot(hostApi);
                if (Directory.Exists(userDataRoot))
                {
                    Directory.Delete(userDataRoot, recursive: true);
                }
            }
            catch
            {
                // Ignore late file-lock errors during uninstall.
            }
        }

        return Task.CompletedTask;
    }

    internal static void NavigateToReportPage(IPotatoVnApi hostApi)
    {
        RunOnMainThread(hostApi, () =>
        {
            try
            {
                hostApi.NavigateTo(typeof(PlayReportPage), PluginDisplayName, null, false);
            }
            catch (Exception ex)
            {
                SafeLog(hostApi, InfoBarSeverity.Error, $"打开游玩报告页面失败: {ex.Message}");
            }
        });
    }

    internal static void RunOnMainThread(IPotatoVnApi? hostApi, Action action)
    {
        if (hostApi is null)
        {
            action();
            return;
        }

        hostApi.InvokeOnMainThread(action);
    }

    internal static string ResolvePluginDirectory(IPotatoVnApi? hostApi)
    {
        try
        {
            string? hostPath = hostApi?.GetPluginPath();
            if (!string.IsNullOrWhiteSpace(hostPath) && Directory.Exists(hostPath))
            {
                return hostPath;
            }
        }
        catch
        {
            // Fall through to assembly location
        }

        string? asmLoc = typeof(Plugin).Assembly.Location;
        if (!string.IsNullOrWhiteSpace(asmLoc))
        {
            string? dir = Path.GetDirectoryName(asmLoc);
            if (!string.IsNullOrWhiteSpace(dir) && Directory.Exists(dir))
            {
                return dir;
            }
        }

        return AppContext.BaseDirectory;
    }

    /// <summary>
    /// Resolves an MSIX-writable data folder dedicated to this plugin under LocalState\PluginData\PlayReport
    /// (kept outside the plugin binaries directory so hot-reload/update never locks plugin DLLs).
    /// </summary>
    internal static string ResolvePluginLocalDataRoot(IPotatoVnApi? hostApi)
    {
        // 1. Official MSIX LocalState via Windows.Storage.ApplicationData.Current.LocalFolder
        try
        {
            string localState = ApplicationData.Current.LocalFolder.Path;
            if (!string.IsNullOrWhiteSpace(localState))
            {
                return Path.Combine(localState, "PluginData", "PlayReport");
            }
        }
        catch
        {
            // Unpackaged / non-MSIX context fallback
        }

        // 2. Derive LocalState from hostApi.GetPluginPath() if inside ...\LocalState\Plugins\<name>
        try
        {
            string? pluginPath = hostApi?.GetPluginPath();
            if (!string.IsNullOrWhiteSpace(pluginPath))
            {
                var parent = Directory.GetParent(pluginPath.TrimEnd(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar));
                if (parent is not null && string.Equals(parent.Name, "Plugins", StringComparison.OrdinalIgnoreCase) && parent.Parent is not null)
                {
                    return Path.Combine(parent.Parent.FullName, "PluginData", "PlayReport");
                }
            }
        }
        catch
        {
            // Fall through
        }

        // 3. Standard user-writable LocalApplicationData fallback
        string localAppData = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
        return Path.Combine(localAppData, "PotatoVN-PlayReport");
    }

    internal static void SafeLog(IPotatoVnApi? hostApi, InfoBarSeverity severity, string msg)
    {
        try
        {
            hostApi?.Log(severity, $"[游玩报告] {msg}");
        }
        catch
        {
            // Never throw from logging
        }
    }

    private static void NotifyGamesDataChanged()
    {
        try
        {
            GamesDataChanged?.Invoke();
        }
        catch
        {
            // Ignore observer errors
        }
    }
}
