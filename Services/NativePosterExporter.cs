using System.Runtime.InteropServices;
using System.Runtime.InteropServices.WindowsRuntime;
using System.Text;
using GalgameManager.WinApp.Base.Contracts;
using Microsoft.UI.Text;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using Microsoft.UI.Xaml.Media.Imaging;
using PotatoVN.PlayReport.Models;
using PotatoVN.PlayReport.UI.Native;
using Windows.Graphics.Imaging;
using Windows.Storage;
using Windows.Storage.Pickers;
using Windows.Storage.Streams;
using Windows.UI;
using WinRT.Interop;
using static PotatoVN.PlayReport.UI.Native.NativeUiFactory;

namespace PotatoVN.PlayReport.Services;

internal static class NativePosterExporter
{
    public static async Task ExportAsync(Page page, Canvas stage, PeriodViewPayloadDto payload, string monthChartStyle, IPotatoVnApi? hostApi)
    {
        var now = DateTime.Now;
        var backdrop = await ResolveBackdropAsync(hostApi);
        if (!page.IsLoaded) return;
        var poster = Compose(payload, monthChartStyle, now, backdrop);
        Canvas.SetLeft(poster, -10000);
        Canvas.SetTop(poster, 0);
        byte[] png;
        stage.Children.Add(poster);
        try
        {
            poster.UpdateLayout();
            await WaitForCoversAsync(poster);
            await Task.Delay(80);
            if (!page.IsLoaded) return;
            poster.UpdateLayout();
            if (poster.ActualWidth <= 0 || poster.ActualHeight <= 0) throw new InvalidOperationException("报告排版尚未完成，请重试。");
            png = await RenderPngAsync(poster);
        }
        finally
        {
            stage.Children.Remove(poster);
        }
        if (!page.IsLoaded) return;
        string name = payload.Mode switch
        {
            "week" => $"PotatoVN-周报-{payload.Anchor}",
            "month" => $"PotatoVN-月报-{payload.Anchor}",
            "year" => $"PotatoVN-年报-{payload.Anchor}",
            _ => $"PotatoVN-生涯总览-{now:yyyyMMdd}"
        };
        string safeName = string.Join("_", name.Split(Path.GetInvalidFileNameChars())).TrimEnd(' ', '.');
        await SaveAsync(hostApi, safeName, png);
    }

    [DllImport("user32.dll", CharSet = CharSet.Unicode, ExactSpelling = true)]
    private static extern bool SystemParametersInfoW(uint action, uint length, [Out] StringBuilder value, uint flags);

    private static ImageSource? HostImage(DependencyObject root)
    {
        var queue = new Queue<(DependencyObject Node, int Depth)>();
        queue.Enqueue((root, 0));
        while (queue.TryDequeue(out var entry))
        {
            if (entry.Node is Panel { Background: ImageBrush { ImageSource: { } source } }) return source;
            if (entry.Depth >= 6) continue;
            int count = VisualTreeHelper.GetChildrenCount(entry.Node);
            for (int index = 0; index < count; index++)
                queue.Enqueue((VisualTreeHelper.GetChild(entry.Node, index), entry.Depth + 1));
        }
        return null;
    }

    private static string? WallpaperPath()
    {
        try
        {
            const uint SPI_GETDESKWALLPAPER = 0x0073;
            var path = new StringBuilder(1024);
            if (SystemParametersInfoW(SPI_GETDESKWALLPAPER, (uint)path.Capacity, path, 0) && File.Exists(path.ToString()))
                return path.ToString();
        }
        catch (Exception) { }
        var roaming = Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData);
        if (string.IsNullOrEmpty(roaming)) return null;
        string cached = Path.Combine(roaming, "Microsoft", "Windows", "Themes", "TranscodedWallpaper");
        return File.Exists(cached) ? cached : null;
    }

    private static async Task<BitmapImage> LoadWallpaperAmbientImageAsync(string path)
    {
        using var stream = new InMemoryRandomAccessStream();
        using (var file = new FileStream(path, FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete, 81920, true))
        {
            var output = stream.AsStreamForWrite();
            await file.CopyToAsync(output);
            await output.FlushAsync();
        }
        stream.Seek(0);
        var bitmap = new BitmapImage { DecodePixelWidth = 4 };
        await bitmap.SetSourceAsync(stream);
        return bitmap;
    }

    private static string? _cachedWallpaperPath;
    private static DateTime _cachedWallpaperWriteUtc;
    private static BitmapImage? _cachedWallpaperBitmap;

    private static async Task<BitmapImage> GetOrLoadWallpaperAmbientImageAsync(string path)
    {
        DateTime writeUtc = DateTime.MinValue;
        try { writeUtc = File.GetLastWriteTimeUtc(path); } catch (Exception) { }
        if (_cachedWallpaperBitmap is not null &&
            string.Equals(_cachedWallpaperPath, path, StringComparison.OrdinalIgnoreCase) &&
            _cachedWallpaperWriteUtc == writeUtc)
        {
            return _cachedWallpaperBitmap;
        }
        var bitmap = await LoadWallpaperAmbientImageAsync(path);
        _cachedWallpaperPath = path;
        _cachedWallpaperWriteUtc = writeUtc;
        _cachedWallpaperBitmap = bitmap;
        return bitmap;
    }

    private sealed record Backdrop(UIElement Layer, bool Custom);

    private static async Task<Backdrop?> ResolveBackdropAsync(IPotatoVnApi? hostApi)
    {
        try
        {
            if (hostApi?.GetMainWindow()?.Content is DependencyObject root && HostImage(root) is { } source)
            {
                var brush = new ImageBrush
                {
                    ImageSource = source, Stretch = Stretch.UniformToFill,
                    AlignmentX = AlignmentX.Center, AlignmentY = AlignmentY.Center
                };
                return new Backdrop(new Border { Background = brush }, true);
            }
        }
        catch (Exception) { }
        try
        {
            bool hasSystemBackdrop = hostApi?.GetMainWindow()?.SystemBackdrop is not null;
            if (hasSystemBackdrop && await Task.Run(WallpaperPath) is { } path)
            {
                var wallpaper = await GetOrLoadWallpaperAmbientImageAsync(path);
                var brush = new ImageBrush
                {
                    ImageSource = wallpaper, Stretch = Stretch.UniformToFill,
                    AlignmentX = AlignmentX.Center, AlignmentY = AlignmentY.Center
                };
                return new Backdrop(new Border { Background = brush }, false);
            }
        }
        catch (Exception) { }
        try
        {
            if (Microsoft.Win32.Registry.GetValue(@"HKEY_CURRENT_USER\Control Panel\Colors", "Background", null) is string value &&
                value.Split(' ', StringSplitOptions.RemoveEmptyEntries) is [var red, var green, var blue] &&
                byte.TryParse(red, out var redValue) && byte.TryParse(green, out var greenValue) && byte.TryParse(blue, out var blueValue))
            {
                var color = Color.FromArgb(255, redValue, greenValue, blueValue);
                return new Backdrop(new Border { Background = new SolidColorBrush(color) }, false);
            }
        }
        catch (Exception) { }
        return null;
    }

    private static Border Compose(PeriodViewPayloadDto payload, string monthChartStyle, DateTime now, Backdrop? backdrop)
    {
        string edition = payload.Mode switch
        {
            "week" => "WEEKLY BRIEF · 自然周报",
            "month" => "MONTHLY REPORT · 月度报告",
            "year" => "ANNUAL ALMANAC · 年度年鉴",
            _ => "LIFETIME OVERVIEW · 报告总览"
        };
        var heading = Stack(3, Text(payload.PeriodTitle, 22, Primary, FontWeights.Bold), Text(payload.PeriodSubtitle, 12, Secondary));
        var header = Stack(8, Pill(edition, true), Pair(heading, Line("PotatoVN · 游玩报告", 12, Muted)));
        if (!string.IsNullOrWhiteSpace(payload.HeadlineInsight)) header.Children.Add(Text(payload.HeadlineInsight, 13, Secondary));
        UIElement body = payload.Mode switch
        {
            "week" => NativeWeekView.Build(payload, false, () => { }, _ => { }, forExport: true),
            "month" => NativeMonthView.Build(payload, false, () => { }, _ => { }, (_, _) => { }, monthChartStyle, _ => { }, forExport: true),
            "year" => NativeYearView.Build(payload, false, () => { }, _ => { }, (_, _) => { }, forExport: true),
            _ => NativeOverviewView.Build(payload, false, () => { }, _ => { }, (_, _) => { }, forExport: true)
        };
        static Border Divider() => new() { Height = 1, Background = NativeTheme.GetBrush(null, Stroke) };
        var footer = Pair(Line("Generated by PotatoVN · 游玩报告", 11.5, Muted), Line(now.ToString("yyyy.MM.dd"), 11.5, Muted));
        bool dark = NativeTheme.CurrentTheme == ElementTheme.Dark;
        var layers = new Grid();
        if (backdrop is not null)
        {
            var tint = backdrop.Custom
                ? dark ? Color.FromArgb(115, 18, 19, 24) : Color.FromArgb(145, 244, 245, 248)
                : dark ? Color.FromArgb(228, 28, 28, 34) : Color.FromArgb(232, 243, 243, 246);
            layers.Children.Add(backdrop.Layer);
            layers.Children.Add(new Border { Background = new SolidColorBrush(tint) });
        }
        layers.Children.Add(new Border
        {
            Background = null, Padding = new Thickness(28),
            Child = Stack(14, header, Divider(), BuildKpiStrip(payload), body, Divider(), footer)
        });
        return new Border
        {
            Width = 1040, RequestedTheme = NativeTheme.CurrentTheme,
            Background = new SolidColorBrush(dark ? Color.FromArgb(255, 22, 23, 28) : Color.FromArgb(255, 243, 245, 248)),
            Child = layers
        };
    }

    private static IEnumerable<Image> PendingCovers(DependencyObject node)
    {
        if (node is Image { Source: BitmapImage { PixelWidth: 0 } } image) yield return image;
        int count = VisualTreeHelper.GetChildrenCount(node);
        for (int index = 0; index < count; index++)
            foreach (var cover in PendingCovers(VisualTreeHelper.GetChild(node, index))) yield return cover;
    }

    private static async Task WaitForCoversAsync(Border poster)
    {
        using var timeout = new CancellationTokenSource();
        async Task WaitAsync(Image image)
        {
            var ready = new TaskCompletionSource(TaskCreationOptions.RunContinuationsAsynchronously);
            void Opened(object sender, RoutedEventArgs args) => ready.TrySetResult();
            void Failed(object sender, ExceptionRoutedEventArgs args) => ready.TrySetResult();
            image.ImageOpened += Opened;
            image.ImageFailed += Failed;
            try
            {
                if (image.Source is BitmapImage { PixelWidth: 0 }) await ready.Task.WaitAsync(timeout.Token);
            }
            catch (OperationCanceledException) when (timeout.IsCancellationRequested) { }
            finally
            {
                image.ImageOpened -= Opened;
                image.ImageFailed -= Failed;
            }
        }
        timeout.CancelAfter(1500);
        await Task.WhenAll(PendingCovers(poster).Select(WaitAsync));
    }

    private static async Task<byte[]> RenderPngAsync(Border poster)
    {
        int width = Math.Max(1, (int)Math.Ceiling(poster.ActualWidth));
        int height = Math.Max(1, (int)Math.Ceiling(poster.ActualHeight));
        double scale = Math.Min(2d, 8000d / Math.Max(width, height));
        var bitmap = new RenderTargetBitmap();
        try
        {
            await bitmap.RenderAsync(poster, Math.Max(1, (int)Math.Round(width * scale)), Math.Max(1, (int)Math.Round(height * scale)));
        }
        catch (Exception) when (scale > 1)
        {
            bitmap = new RenderTargetBitmap();
            await bitmap.RenderAsync(poster, width, height);
        }
        var pixels = await bitmap.GetPixelsAsync();
        using var stream = new InMemoryRandomAccessStream();
        var encoder = await BitmapEncoder.CreateAsync(BitmapEncoder.PngEncoderId, stream);
        encoder.SetPixelData(BitmapPixelFormat.Bgra8, BitmapAlphaMode.Premultiplied,
            (uint)bitmap.PixelWidth, (uint)bitmap.PixelHeight, 96, 96, pixels.ToArray());
        await encoder.FlushAsync();
        stream.Seek(0);
        using var reader = new DataReader(stream);
        var bytes = new byte[checked((int)stream.Size)];
        if (await reader.LoadAsync((uint)bytes.Length) != bytes.Length) throw new IOException("未能完整读取 PNG 数据。");
        reader.ReadBytes(bytes);
        return bytes;
    }

    private static async Task SaveAsync(IPotatoVnApi? hostApi, string name, byte[] png)
    {
        string savedPath;
        try
        {
            var window = hostApi?.GetMainWindow() ?? throw new InvalidOperationException("无法获取主窗口。");
            var picker = new FileSavePicker { SuggestedStartLocation = PickerLocationId.PicturesLibrary, SuggestedFileName = name };
            picker.FileTypeChoices.Add("PNG 高清长图", new List<string> { ".png" });
            InitializeWithWindow.Initialize(picker, WindowNative.GetWindowHandle(window));
            var targetFile = await picker.PickSaveFileAsync();
            if (targetFile is null) return;
            await FileIO.WriteBytesAsync(targetFile, png);
            savedPath = targetFile.Path;
        }
        catch (OperationCanceledException) { return; }
        catch (Exception ex)
        {
            Plugin.SafeLog(hostApi, InfoBarSeverity.Warning, $"保存对话框写入失败，尝试自动保存：{ex.Message}");
            savedPath = await SaveFallbackAsync(hostApi, name, png);
        }
        hostApi?.Info(InfoBarSeverity.Success, "总结长图已保存", $"已导出至：{savedPath}", 4500);
    }

    private static IEnumerable<string> Folders(IPotatoVnApi? hostApi)
    {
        var pictures = Environment.GetFolderPath(Environment.SpecialFolder.MyPictures, Environment.SpecialFolderOption.DoNotVerify);
        if (!string.IsNullOrEmpty(pictures)) yield return Path.Combine(pictures, "PotatoVN 游玩报告");
        var profile = Environment.GetFolderPath(Environment.SpecialFolder.UserProfile);
        if (!string.IsNullOrEmpty(profile)) yield return Path.Combine(profile, "Downloads", "PotatoVN 游玩报告");
        yield return Path.Combine(Plugin.ResolvePluginLocalDataRoot(hostApi), "Exports");
    }

    private static async Task<string> SaveFallbackAsync(IPotatoVnApi? hostApi, string name, byte[] png)
    {
        foreach (string folder in Folders(hostApi))
        {
            try
            {
                Directory.CreateDirectory(folder);
                string temporary = Path.Combine(folder, $"{Guid.NewGuid():N}.tmp");
                try
                {
                    await File.WriteAllBytesAsync(temporary, png);
                    for (int index = 0; ; index++)
                    {
                        string path = Path.Combine(folder, index == 0 ? $"{name}.png" : $"{name} ({index}).png");
                        try
                        {
                            File.Move(temporary, path);
                            return path;
                        }
                        catch (IOException) when (File.Exists(path)) { }
                    }
                }
                finally
                {
                    if (File.Exists(temporary)) File.Delete(temporary);
                }
            }
            catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
            {
                Plugin.SafeLog(hostApi, InfoBarSeverity.Warning, $"自动保存到 {folder} 失败：{ex.Message}");
            }
        }
        throw new IOException("无法保存长图，请检查目录权限和可用空间。");
    }
}
