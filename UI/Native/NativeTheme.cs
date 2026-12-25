using System.Globalization;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Media.Imaging;
using Microsoft.UI.Xaml.Media;
using Windows.UI;

namespace PotatoVN.PlayReport.UI.Native;

internal static class NativeTheme
{
    public static ElementTheme CurrentTheme { get; private set; } = ElementTheme.Dark;

    public static void SetCurrentTheme(ElementTheme theme)
    {
        if (theme != ElementTheme.Default) CurrentTheme = theme;
    }

    private static readonly IReadOnlyDictionary<string, Color> FallbackColors = new Dictionary<string, Color>(StringComparer.Ordinal)
    {
        ["CardBackgroundFillColorDefaultBrush"] = Color.FromArgb(18, 255, 255, 255),
        ["CardBackgroundFillColorSecondaryBrush"] = Color.FromArgb(10, 255, 255, 255),
        ["CardStrokeColorDefaultBrush"] = Color.FromArgb(24, 255, 255, 255),
        ["TextFillColorPrimaryBrush"] = Color.FromArgb(255, 245, 245, 245),
        ["TextFillColorSecondaryBrush"] = Color.FromArgb(255, 190, 193, 198),
        ["TextFillColorTertiaryBrush"] = Color.FromArgb(255, 150, 154, 160),
        ["AccentTextFillColorPrimaryBrush"] = Color.FromArgb(255, 120, 180, 255),
        ["AccentFillColorDefaultBrush"] = Color.FromArgb(255, 91, 155, 255),
        ["SubtleFillColorSecondaryBrush"] = Color.FromArgb(16, 255, 255, 255)
    };

    private static readonly IReadOnlyDictionary<string, Color> LightFallbackColors = new Dictionary<string, Color>(StringComparer.Ordinal)
    {
        ["CardBackgroundFillColorDefaultBrush"] = Color.FromArgb(196, 255, 255, 255),
        ["CardBackgroundFillColorSecondaryBrush"] = Color.FromArgb(150, 246, 247, 250),
        ["CardStrokeColorDefaultBrush"] = Color.FromArgb(26, 0, 0, 0),
        ["TextFillColorPrimaryBrush"] = Color.FromArgb(255, 24, 25, 28),
        ["TextFillColorSecondaryBrush"] = Color.FromArgb(255, 88, 92, 100),
        ["TextFillColorTertiaryBrush"] = Color.FromArgb(255, 118, 122, 132),
        ["AccentTextFillColorPrimaryBrush"] = Color.FromArgb(255, 0, 62, 146),
        ["AccentFillColorDefaultBrush"] = Color.FromArgb(255, 0, 95, 184),
        ["SubtleFillColorSecondaryBrush"] = Color.FromArgb(16, 0, 0, 0)
    };

    public static readonly double[] MonoSteps = [1, 0.78, 0.60, 0.46, 0.36, 0.28];

    private static bool Light => CurrentTheme == ElementTheme.Light;

    public static Color AccentColor() => GetBrush(null, "AccentFillColorDefaultBrush") is SolidColorBrush accent
        ? accent.Color
        : (Light ? LightFallbackColors : FallbackColors)["AccentFillColorDefaultBrush"];

    public static SolidColorBrush AccentBrushWithOpacity(double opacity)
    {
        var color = AccentColor();
        color.A = (byte)Math.Round(255 * Math.Clamp(opacity, 0, 1));
        return new SolidColorBrush(color);
    }

    public static Brush HeatBrush(int level) => level switch
    {
        <= 0 => GetBrush(null, "CardBackgroundFillColorSecondaryBrush"),
        1 => AccentBrushWithOpacity(Light ? 0.20 : 0.24),
        2 => AccentBrushWithOpacity(Light ? 0.40 : 0.45),
        3 => AccentBrushWithOpacity(Light ? 0.66 : 0.70),
        _ => AccentBrushWithOpacity(Light ? 0.92 : 0.95)
    };

    public static Color StatusColor(string status) => status switch
    {
        "played" => Color.FromArgb(255, 0x34, 0xD3, 0x99),
        "playing" => AccentColor(),
        "shelved" => Color.FromArgb(255, 0xF5, 0x9E, 0x0B),
        "abandoned" => Color.FromArgb(255, 0xF8, 0x71, 0x71),
        "want" => Color.FromArgb(255, 0xA7, 0x8B, 0xFA),
        _ => Color.FromArgb(255, 145, 149, 156)
    };

    public static string NormalizeStatusLabel(string status, string rawLabel) => status switch
    {
        "played" => "玩过",
        "playing" => "在玩",
        "shelved" => "搁置",
        "abandoned" => "抛弃",
        "want" => "想玩",
        "none" => "未设置",
        _ => rawLabel.Trim() switch
        {
            "攻略中" or "在玩" => "在玩",
            "已通关" or "本期通关" or "通关" or "玩过" => "玩过",
            "弃坑" or "抛弃" => "抛弃",
            "搁置" => "搁置",
            "想玩" => "想玩",
            _ => "未设置"
        }
    };

    public static SolidColorBrush RatingGoldBrush() => new(Light
        ? Color.FromArgb(255, 0xD9, 0x77, 0x06)
        : Color.FromArgb(255, 0xFB, 0xBF, 0x24));

    public static Brush GetBrush(FrameworkElement? element, string key)
    {
        ElementTheme theme = element?.ActualTheme is ElementTheme.Dark or ElementTheme.Light ? element.ActualTheme : CurrentTheme;
        try
        {
            if (element is not null && TryFindBrush(element.Resources, theme, key, out var local)) return local;
            var app = Application.Current;
            if (app is not null && TryFindBrush(app.Resources, theme, key, out var application)) return application;
        }
        catch
        {
        }

        var palette = theme == ElementTheme.Light ? LightFallbackColors : FallbackColors;
        return new SolidColorBrush(palette.TryGetValue(key, out var color) ? color : FallbackColors["TextFillColorPrimaryBrush"]);
    }

    public static (string Num, string Unit) FormatDurationParts(int minutes)
    {
        if (minutes <= 0) return ("0", "小时");
        if (minutes < 60) return (minutes.ToString(), "分钟");
        double hours = minutes / 60d;
        return (hours >= 1000 ? Math.Round(hours, MidpointRounding.AwayFromZero).ToString("N0", CultureInfo.InvariantCulture)
            : hours.ToString("0.0", CultureInfo.InvariantCulture), "小时");
    }

    public static string FormatInlineDuration(int minutes)
    {
        var parts = FormatDurationParts(minutes);
        return $"{parts.Num} {parts.Unit}";
    }

    public static string FormatCompactAxis(int minutes) => minutes switch
    {
        <= 0 => "0",
        < 60 => $"{minutes}m",
        < 6000 => FormattableString.Invariant($"{minutes / 60d:0.0}h"),
        _ => $"{Math.Round(minutes / 60d, MidpointRounding.AwayFromZero)}h"
    };

    public static string FormatPercent(double ratio)
    {
        double percent = ratio * 100;
        if (percent <= 0) return "0%";
        if (percent >= 99.5 && ratio < 0.9995) return Math.Min(99.9, percent).ToString("0.0", CultureInfo.InvariantCulture) + "%";
        return percent.ToString(percent >= 10 ? "0" : "0.0", CultureInfo.InvariantCulture) + "%";
    }

    public static BitmapImage? CreateLocalCoverImage(string? path, int decodeWidth)
    {
        if (string.IsNullOrWhiteSpace(path)) return null;
        try
        {
            if (!File.Exists(path)) return null;
            var image = new BitmapImage { DecodePixelWidth = Math.Max(1, decodeWidth) };
            image.UriSource = new Uri(path, UriKind.Absolute);
            return image;
        }
        catch
        {
            return null;
        }
    }

    private static bool TryFindBrush(ResourceDictionary resources, ElementTheme theme, string key, out Brush brush)
    {
        bool appMatchesTheme = Application.Current is not null &&
            (theme == ElementTheme.Light) == (Application.Current.RequestedTheme == ApplicationTheme.Light);
        if (!appMatchesTheme)
        {
            brush = null!;
            return false;
        }

        string themeName = theme == ElementTheme.Light ? "Light" : "Dark";
        return TryThemedBrush(resources, themeName, key, out brush) ||
               TryThemedBrush(resources, "Default", key, out brush) ||
               TryDictionaryValue(resources, key, out brush);
    }

    private static bool TryThemedBrush(ResourceDictionary resources, string themeName, string key, out Brush brush)
    {
        if (TryGetThemeDictionary(resources.ThemeDictionaries, themeName, out var themeDictionary) &&
            TryDictionaryValue(themeDictionary, key, out brush)) return true;

        var merged = resources.MergedDictionaries;
        for (int index = merged.Count - 1; index >= 0; index--)
        {
            if (TryThemedBrush(merged[index], themeName, key, out brush)) return true;
        }

        brush = null!;
        return false;
    }

    private static bool TryDictionaryValue(ResourceDictionary resources, string key, out Brush brush)
    {
        if (resources.ContainsKey(key) && resources[key] is Brush resourceBrush)
        {
            brush = resourceBrush;
            return true;
        }

        foreach (var merged in resources.MergedDictionaries)
        {
            if (TryDictionaryValue(merged, key, out brush)) return true;
        }

        brush = null!;
        return false;
    }

    private static bool TryGetThemeDictionary(IDictionary<object, object> dictionaries, string key, out ResourceDictionary dictionary)
    {
        if (dictionaries.TryGetValue(key, out var value) && value is ResourceDictionary resourceDictionary)
        {
            dictionary = resourceDictionary;
            return true;
        }

        dictionary = null!;
        return false;
    }
}
