using Microsoft.UI.Composition;
using Microsoft.UI.Composition.SystemBackdrops;
using Microsoft.UI.Text;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Controls.Primitives;
using Microsoft.UI.Xaml.Documents;
using Microsoft.UI.Xaml.Media;
using PotatoVN.PlayReport.Models;
using Windows.Foundation;
using static PotatoVN.PlayReport.UI.Native.NativeTheme;

namespace PotatoVN.PlayReport.UI.Native;

internal static class NativeUiFactory
{
    public const string Primary = "TextFillColorPrimaryBrush";
    public const string Secondary = "TextFillColorSecondaryBrush";
    public const string Muted = "TextFillColorTertiaryBrush";
    public const string Accent = "AccentTextFillColorPrimaryBrush";
    public const string Stroke = "CardStrokeColorDefaultBrush";
    public const string Surface = "CardBackgroundFillColorSecondaryBrush";

    public static TextBlock Text(string value, double size = 14, string brushKey = Primary, Windows.UI.Text.FontWeight? weight = null) => new()
    {
        Text = value, FontSize = size, FontWeight = weight ?? FontWeights.Normal,
        Foreground = GetBrush(null, brushKey), TextWrapping = TextWrapping.Wrap,
        VerticalAlignment = VerticalAlignment.Center
    };

    public static TextBlock Line(string value, double size = 12, string brushKey = Secondary, bool bold = false)
    {
        var line = Text(value, size, brushKey, bold ? FontWeights.SemiBold : FontWeights.Normal);
        line.TextWrapping = TextWrapping.NoWrap;
        line.TextTrimming = TextTrimming.CharacterEllipsis;
        return line;
    }

    public static StackPanel Stack(double spacing, params UIElement[] children)
    {
        var panel = new StackPanel { Spacing = spacing };
        foreach (var child in children) panel.Children.Add(child);
        return panel;
    }

    public static StackPanel Row(double spacing, params UIElement[] children)
    {
        var panel = Stack(spacing, children);
        panel.Orientation = Orientation.Horizontal;
        panel.VerticalAlignment = VerticalAlignment.Center;
        return panel;
    }

    public static Grid Columns(double spacing, params double[] weights)
    {
        var grid = new Grid { ColumnSpacing = spacing };
        foreach (double weight in weights)
            grid.ColumnDefinitions.Add(new ColumnDefinition { Width = weight == 0 ? GridLength.Auto : new GridLength(weight, GridUnitType.Star) });
        return grid;
    }

    public static void Place(Grid grid, FrameworkElement child, int column, int row = 0)
    {
        Grid.SetColumn(child, column);
        Grid.SetRow(child, row);
        grid.Children.Add(child);
    }

    public static Grid Pair(FrameworkElement left, FrameworkElement right, double leftWeight = 1, double rightWeight = 0, double spacing = 8)
    {
        var grid = Columns(spacing, leftWeight, rightWeight);
        Place(grid, left, 0);
        Place(grid, right, 1);
        return grid;
    }

    public static Grid Split(FrameworkElement left, FrameworkElement right, double leftWeight = 1.35, double rightWeight = 1, double breakpoint = 820)
    {
        var grid = Pair(left, right, leftWeight, rightWeight, 12);
        grid.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
        grid.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
        grid.SizeChanged += (_, args) =>
        {
            bool narrow = args.NewSize.Width < breakpoint;
            if (narrow == (Grid.GetRow(right) == 1)) return;
            grid.RowSpacing = narrow ? 12 : 0;
            Grid.SetColumnSpan(left, narrow ? 2 : 1);
            Grid.SetColumnSpan(right, narrow ? 2 : 1);
            Grid.SetColumn(right, narrow ? 0 : 1);
            Grid.SetRow(right, narrow ? 1 : 0);
        };
        return grid;
    }

    public static Grid Tiles(int count, double spacing, params FrameworkElement[] items) =>
        BuildTiles(count, spacing, false, items);

    public static Grid EqualTiles(int count, double spacing, params FrameworkElement[] items) =>
        BuildTiles(count, spacing, true, items);

    private static Grid BuildTiles(int count, double spacing, bool stretchRows, FrameworkElement[] items)
    {
        var grid = Columns(spacing, Enumerable.Repeat(1d, count).ToArray());
        grid.RowSpacing = spacing;
        var rowHeight = stretchRows ? new GridLength(1, GridUnitType.Star) : GridLength.Auto;
        for (int index = 0; index < items.Length; index++)
        {
            if (index % count == 0) grid.RowDefinitions.Add(new RowDefinition { Height = rowHeight });
            Place(grid, items[index], index % count, index / count);
        }
        return grid;
    }

    public static Border FillCard(FrameworkElement header, FrameworkElement body, double spacing = 12, FrameworkElement? footer = null)
    {
        var grid = new Grid { RowSpacing = spacing };
        grid.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
        grid.RowDefinitions.Add(new RowDefinition { Height = new GridLength(1, GridUnitType.Star) });
        Place(grid, header, 0, 0);
        Place(grid, body, 0, 1);
        if (footer is not null)
        {
            grid.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
            Place(grid, footer, 0, 2);
        }
        return Card(grid);
    }

    public static Border Card(UIElement content, bool inner = false) => new()
    {
        Background = GetBrush(null, inner ? Surface : "CardBackgroundFillColorDefaultBrush"),
        BorderBrush = GetBrush(null, Stroke), BorderThickness = new Thickness(1),
        CornerRadius = new CornerRadius(inner ? 6 : 8), Padding = new Thickness(inner ? 12 : 16), Child = content
    };

    public static Border SubCard(string title, string value, string? detail = null)
    {
        var main = Text(value, 14, Primary, FontWeights.SemiBold);
        main.MaxLines = 2;
        main.TextTrimming = TextTrimming.CharacterEllipsis;
        var content = Stack(5, Text(title, 12, Secondary), main);
        if (!string.IsNullOrWhiteSpace(detail)) content.Children.Add(Line(detail, 11.5, Muted));
        content.VerticalAlignment = VerticalAlignment.Center;
        var card = Card(content, true);
        card.VerticalAlignment = VerticalAlignment.Stretch;
        ToolTipService.SetToolTip(card, detail is null ? value : $"{value}\n{detail}");
        return card;
    }

    public static Border Pill(string label, bool accent = false) => new()
    {
        Background = accent ? AccentBrushWithOpacity(0.1) : GetBrush(null, Surface),
        CornerRadius = new CornerRadius(12), Padding = new Thickness(8, 3, 8, 3),
        HorizontalAlignment = HorizontalAlignment.Left, VerticalAlignment = VerticalAlignment.Center,
        Child = Line(label, 11.5, accent ? Accent : Secondary, accent)
    };

    public static Grid CardHeader(string title, string? subtitle = null, string? rightBadge = null, UIElement? rightControl = null)
    {
        var labels = Stack(3, Text(title, 15, Primary, FontWeights.SemiBold));
        labels.VerticalAlignment = VerticalAlignment.Center;
        if (!string.IsNullOrWhiteSpace(subtitle)) labels.Children.Add(Text(subtitle, 12, Secondary));
        if (rightControl is null && rightBadge is not null) rightControl = Pill(rightBadge);
        return rightControl is null ? new Grid { Children = { labels } } : Pair(labels, new Border { Child = rightControl });
    }

    public static TextBlock Metric(string number, string unit, double size = 27)
    {
        var text = Text(string.Empty, size, Primary, FontWeights.Bold);
        text.Inlines.Add(new Run { Text = number });
        text.Inlines.Add(new Run { Text = " " + unit, FontSize = 12, FontWeight = FontWeights.Normal, Foreground = GetBrush(null, Secondary) });
        return text;
    }

    private static Border Kpi(string title, string badge, string number, string unit, string detail)
    {
        var metric = Metric(number, unit);
        metric.VerticalAlignment = VerticalAlignment.Center;
        return FillCard(Pair(Text(title, 12, Secondary), Pill(badge), spacing: 4), metric, 7, Text(detail, 11.5, Muted));
    }

    public static Grid BuildKpiStrip(PeriodViewPayloadDto payload)
    {
        var stats = payload.Kpi;
        var overview = payload.Overview;
        bool lifetime = payload.Mode == "overview";
        var total = FormatDurationParts(stats.TotalMinutes);
        var average = FormatDurationParts(stats.ActiveDailyAvgMinutes);
        string previous = payload.Mode switch { "week" => "上周", "year" => "去年", _ => "上月" };
        string totalDetail = $"累计 {stats.TotalMinutes:N0} 分钟";
        string averageDetail = $"自然日均 {FormatInlineDuration(stats.CalendarDailyAvgMinutes)}";
        if (!lifetime)
        {
            totalDetail += $" · {previous} {FormatInlineDuration(stats.PrevTotalMinutes)}";
            averageDetail += $"（按 {stats.ElapsedCalendarDays} 天计）";
        }
        else if (overview is not null)
        {
            if (overview.LegacyUnloggedMinutes > 0) totalDetail += $" · 含 {FormatInlineDuration(overview.LegacyUnloggedMinutes)} 旧存档";
            else if (overview.EarliestDate is { } date) totalDetail += $" · 始于 {date.Replace('-', '.')}";
            if (overview.Milestones.PeakDayMinutes > 0) averageDetail = $"历史单日峰值 {FormatInlineDuration(overview.Milestones.PeakDayMinutes)}";
        }
        int completed = overview?.CompletedGamesCount ?? stats.CompletedInPeriodCount;
        int played = overview?.PlayedGamesCount ?? stats.PlayedGamesCount;
        double rate = Math.Round(100d * stats.ActiveDays / Math.Max(1, stats.ElapsedCalendarDays), MidpointRounding.AwayFromZero);
        string streak = stats.LongestStreakDays > 0
            ? $"连续打卡区间：{CompactDate(stats.StreakRangeText)}"
            : lifetime ? "暂无连续打卡记录" : "本期暂无连续打卡记录";
        string gamesDetail = lifetime
            ? $"全库共 {overview?.TotalLibraryGames ?? stats.NewAddedCount} 部 · 玩过占比 {(played > 0 ? 100d * completed / played : 0):0}%"
            : $"本期新入库 {stats.NewAddedCount} 部作品";
        string delta = string.IsNullOrWhiteSpace(stats.DeltaText) ? "持平" : stats.DeltaText;
        var totals = Pair(Kpi("总游玩时长", lifetime ? overview?.SpanYearsText ?? "累计" : delta, total.Num, total.Unit, totalDetail),
            Kpi("活跃日均时长", "真实强度", average.Num, $"{average.Unit} / 活跃日", averageDetail), 1, 1, 12);
        var counts = Pair(Kpi("活跃与连续打卡", $"最长连续 {stats.LongestStreakDays} 天", stats.ActiveDays.ToString(),
                lifetime && rate == 0 ? "天活跃" : $"天活跃 ({rate}%)", streak),
            Kpi("游玩作品统计", $"玩过 {completed} 部", played.ToString(), "部", gamesDetail), 1, 1, 12);
        return Split(totals, counts, 1, 1, 900);
    }

    public static string CompactDate(string value) => System.Text.RegularExpressions.Regex.Replace(value,
        @"(\d{1,2})\s*月\s*(\d{1,2})\s*日(?:\s*·\s*)?", match =>
            $"{match.Groups[1].Value.PadLeft(2, '0')}.{match.Groups[2].Value.PadLeft(2, '0')} ").Trim();

    public static Border Masthead(PeriodViewPayloadDto payload, string narrative)
    {
        var overview = payload.Overview;
        string period = overview is null ? "年度" : "生涯";
        string edition = overview is null ? "POTATOVN YEAR IN REVIEW" : "POTATOVN LIFETIME ARCHIVE";
        var heading = Wrap([Text(overview?.SpanWatermark ?? payload.Anchor, 34, Primary, FontWeights.Bold), Pill(edition, true)]);
        var intro = Stack(9, heading, Text(narrative), Text(payload.RhythmComment, 12, Secondary));
        intro.VerticalAlignment = VerticalAlignment.Center;
        var span = overview is null ? SubCard("活跃月份跨度", $"{payload.Months.Count(month => month.Minutes > 0)} / 12 个月")
            : SubCard("活跃年份跨度", $"{overview.ActiveYearsCount} 个年份");
        var studio = SubCard(period + "最常相伴会社", payload.Studios.FirstOrDefault()?.Name ?? "—");
        string tags = string.Join(" · ", payload.Tags.Take(3).Select(tag => tag.Name));
        var signatures = new Grid { RowSpacing = 8 };
        signatures.RowDefinitions.Add(new RowDefinition { Height = new GridLength(1, GridUnitType.Star) });
        signatures.RowDefinitions.Add(new RowDefinition { Height = new GridLength(1, GridUnitType.Star) });
        Place(signatures, EqualTiles(2, 8, span, studio), 0, 0);
        Place(signatures, SubCard(period + "核心题材印记", tags.Length > 0 ? tags : "视觉小说 · 故事叙事"), 0, 1);
        return Card(Split(intro, signatures));
    }

    public static Border Dot(Brush brush) => new()
    {
        Width = 6, Height = 6, CornerRadius = new CornerRadius(3), Background = brush, VerticalAlignment = VerticalAlignment.Center
    };

    public static StackPanel QuietStatus(string status, string rawLabel) =>
        Row(5, Dot(new SolidColorBrush(StatusColor(status))), Line(NormalizeStatusLabel(status, rawLabel), 11.5));

    public static TextBlock? QuietRating(double? ratingValue, bool isPersonal)
    {
        if (ratingValue is not > 0) return null;
        var text = Line(FormattableString.Invariant($"★ {ratingValue:0.0}"), 11.5, Primary, true);
        text.Foreground = RatingGoldBrush();
        ToolTipService.SetToolTip(text, isPersonal ? "个人评分" : "综合评分");
        return text;
    }

    public static Border RhythmStrip(string comment) => Card(Pair(Dot(AccentBrushWithOpacity(1)), Text(comment, 12, Secondary), 0, 1), true);

    public static Border MonoProgressBar(double ratio, double opacity = 1, double height = 5)
    {
        var radius = new CornerRadius(height / 2);
        var fill = new Border { Background = AccentBrushWithOpacity(opacity), CornerRadius = radius, Width = 0, HorizontalAlignment = HorizontalAlignment.Left };
        var track = new Border { Height = height, CornerRadius = radius, Background = GetBrush(null, Surface), Child = fill };
        track.SizeChanged += (_, args) => fill.Width = ratio <= 0 ? 0 : Math.Clamp(args.NewSize.Width * ratio, Math.Min(4, args.NewSize.Width), args.NewSize.Width);
        return track;
    }

    public static Border EmptyStateCard(PeriodViewPayloadDto payload, string? latestPlayDate, Action<string, string> navigatePeriod)
    {
        bool overview = payload.Mode == "overview";
        var content = Stack(10, new FontIcon { Glyph = "\uE787", FontSize = 22, Foreground = GetBrush(null, Accent) },
            Text(overview ? "尚未积累游玩记录" : "该周期尚未记录游玩时光", 18, Primary, FontWeights.SemiBold),
            Text(string.IsNullOrWhiteSpace(payload.HeadlineInsight) ? "你可以切换到过往周期回顾足迹，或在 PotatoVN 启动任意一部作品开启新的记录。" : payload.HeadlineInsight, 13, Secondary));
        content.HorizontalAlignment = HorizontalAlignment.Center;
        content.Margin = new Thickness(16, 32, 16, 32);
        if (!overview && latestPlayDate is { Length: 10 })
        {
            string target = payload.Mode switch { "year" => latestPlayDate[..4], "month" => latestPlayDate[..7], _ => latestPlayDate };
            if (target != payload.Anchor)
            {
                var jump = new Button { Content = $"跳至最近活跃周期 ({target})" };
                jump.Click += (_, _) => navigatePeriod(payload.Mode, target);
                content.Children.Add(jump);
            }
        }
        foreach (FrameworkElement child in content.Children) child.HorizontalAlignment = HorizontalAlignment.Center;
        return Card(content);
    }

    public static Border Cover(string? path, double width, double height)
    {
        var image = CreateLocalCoverImage(path, (int)(width * 2));
        return new Border
        {
            Width = width, Height = height, CornerRadius = new CornerRadius(width < 40 ? 3 : 6),
            Background = GetBrush(null, Surface), VerticalAlignment = VerticalAlignment.Center,
            Child = image is null ? new FontIcon { Glyph = "\uE7FC", FontSize = 15, Foreground = GetBrush(null, Muted) }
                : new Image { Source = image, Width = width, Height = height, Stretch = Stretch.UniformToFill }
        };
    }

    public static Button StyleSubtleButton(Button button, double cornerRadius = 6)
    {
        var transparent = new SolidColorBrush(Microsoft.UI.Colors.Transparent);
        button.Background = transparent;
        button.BorderBrush = transparent;
        button.BorderThickness = new Thickness(0);
        button.CornerRadius = new CornerRadius(cornerRadius);
        button.Resources["ButtonBackground"] = transparent;
        button.Resources["ButtonBackgroundDisabled"] = transparent;
        button.Resources["ButtonBorderBrush"] = transparent;
        button.Resources["ButtonBorderBrushPointerOver"] = transparent;
        button.Resources["ButtonBorderBrushPressed"] = transparent;
        button.Resources["ButtonBorderBrushDisabled"] = transparent;
        return button;
    }

    public static Button ActionButton(string label, string glyph, string? styleKey = null)
    {
        var button = new Button
        {
            Content = Row(7, new FontIcon { Glyph = glyph, FontSize = 14 }, new TextBlock { Text = label, FontSize = 13 }),
            Padding = new Thickness(12, 7, 12, 7), VerticalAlignment = VerticalAlignment.Center
        };
        if (styleKey is not null && Application.Current.Resources.TryGetValue(styleKey, out var resource) && resource is Style style)
            button.Style = style;
        else if (styleKey is null)
            StyleSubtleButton(button);
        return button;
    }

    public static Flyout CreateAcrylicFlyout(UIElement content, FlyoutPlacementMode placement, Thickness? padding = null)
    {
        bool isLight = CurrentTheme == ElementTheme.Light;
        bool supportsAcrylic = DesktopAcrylicController.IsSupported();
        Brush presenterBg = supportsAcrylic
            ? new SolidColorBrush(Microsoft.UI.Colors.Transparent)
            : new SolidColorBrush(isLight ? Windows.UI.Color.FromArgb(255, 243, 243, 246) : Windows.UI.Color.FromArgb(255, 32, 32, 38));
        var presenterStyle = new Style(typeof(FlyoutPresenter));
        presenterStyle.Setters.Add(new Setter(FrameworkElement.RequestedThemeProperty, CurrentTheme));
        presenterStyle.Setters.Add(new Setter(Control.BackgroundProperty, presenterBg));
        presenterStyle.Setters.Add(new Setter(Control.PaddingProperty, padding ?? new Thickness(14, 12, 14, 12)));
        presenterStyle.Setters.Add(new Setter(Control.CornerRadiusProperty, new CornerRadius(8)));
        presenterStyle.Setters.Add(new Setter(Control.BorderBrushProperty, new SolidColorBrush(
            isLight ? Windows.UI.Color.FromArgb(22, 0, 0, 0) : Windows.UI.Color.FromArgb(18, 255, 255, 255))));
        presenterStyle.Setters.Add(new Setter(Control.BorderThicknessProperty, new Thickness(1)));
        presenterStyle.Setters.Add(new Setter(ScrollViewer.VerticalScrollBarVisibilityProperty, ScrollBarVisibility.Disabled));
        presenterStyle.Setters.Add(new Setter(ScrollViewer.HorizontalScrollBarVisibilityProperty, ScrollBarVisibility.Disabled));
        var flyout = new Flyout
        {
            Content = content,
            Placement = placement,
            ShouldConstrainToRootBounds = false,
            FlyoutPresenterStyle = presenterStyle
        };
        if (supportsAcrylic)
        {
            flyout.SystemBackdrop = new FlyoutDesktopAcrylicBackdrop(isLight);
        }
        return flyout;
    }

    private sealed class FlyoutDesktopAcrylicBackdrop : SystemBackdrop
    {
        private readonly bool _isLight;
        private DesktopAcrylicController? _controller;
        private SystemBackdropConfiguration? _configuration;

        public FlyoutDesktopAcrylicBackdrop(bool isLight) => _isLight = isLight;

        protected override void OnTargetConnected(ICompositionSupportsSystemBackdrop connectedTarget, XamlRoot xamlRoot)
        {
            base.OnTargetConnected(connectedTarget, xamlRoot);
            if (!DesktopAcrylicController.IsSupported()) return;

            _controller?.Dispose();
            _configuration = GetDefaultSystemBackdropConfiguration(connectedTarget, xamlRoot);
            _configuration.IsInputActive = true;
            _configuration.Theme = _isLight ? SystemBackdropTheme.Light : SystemBackdropTheme.Dark;

            _controller = new DesktopAcrylicController
            {
                Kind = DesktopAcrylicKind.Thin,
                TintColor = _isLight
                    ? Windows.UI.Color.FromArgb(255, 248, 248, 252)
                    : Windows.UI.Color.FromArgb(255, 26, 26, 32),
                TintOpacity = 0.0f,
                LuminosityOpacity = _isLight ? 0.68f : 0.62f,
                FallbackColor = _isLight
                    ? Windows.UI.Color.FromArgb(255, 243, 243, 246)
                    : Windows.UI.Color.FromArgb(255, 32, 32, 38)
            };
            _controller.AddSystemBackdropTarget(connectedTarget);
            _controller.SetSystemBackdropConfiguration(_configuration);
        }

        protected override void OnDefaultSystemBackdropConfigurationChanged(ICompositionSupportsSystemBackdrop target, XamlRoot xamlRoot)
        {
            if (_configuration is null) return;
            base.OnDefaultSystemBackdropConfigurationChanged(target, xamlRoot);
            _configuration.IsInputActive = true;
            _configuration.Theme = _isLight ? SystemBackdropTheme.Light : SystemBackdropTheme.Dark;
        }

        protected override void OnTargetDisconnected(ICompositionSupportsSystemBackdrop disconnectedTarget)
        {
            base.OnTargetDisconnected(disconnectedTarget);
            _controller?.RemoveSystemBackdropTarget(disconnectedTarget);
            _controller?.Dispose();
            _controller = null;
            _configuration = null;
        }
    }

    public static Panel Wrap(IEnumerable<UIElement> items, int maxRows = 0, Action<int>? onVisibleCountChanged = null)
    {
        var panel = new ChipPanel(maxRows, onVisibleCountChanged);
        foreach (var item in items) panel.Children.Add(item);
        return panel;
    }

    private sealed class ChipPanel(int maxRows, Action<int>? onVisibleCountChanged) : Panel
    {
        private int _lastVisibleCount = -1;

        protected override Size MeasureOverride(Size availableSize) => Layout(availableSize.Width, false);

        protected override Size ArrangeOverride(Size finalSize)
        {
            Layout(finalSize.Width, true);
            return finalSize;
        }

        private Size Layout(double width, bool arrange)
        {
            bool overflowed = false;
            int row = 0, visibleCount = 0;
            double left = 0, top = 0, height = 0, used = 0;
            foreach (var item in Children)
            {
                if (!arrange) item.Measure(new Size(width, double.PositiveInfinity));
                if (overflowed)
                {
                    if (arrange) HideOverflow(item);
                    continue;
                }
                var size = item.DesiredSize;
                if (left > 0 && left + size.Width > width)
                {
                    row++;
                    if (maxRows > 0 && row >= maxRows)
                    {
                        overflowed = true;
                        if (arrange) HideOverflow(item);
                        continue;
                    }
                    top += height + 6;
                    left = height = 0;
                }
                if (arrange)
                {
                    item.Opacity = 1;
                    item.IsHitTestVisible = true;
                    if (item is Control control) control.IsTabStop = true;
                    item.Arrange(new Rect(left, top, size.Width, size.Height));
                }
                visibleCount++;
                used = Math.Max(used, left + size.Width);
                height = Math.Max(height, size.Height);
                left += size.Width + 7;
            }
            if (arrange && onVisibleCountChanged is not null && visibleCount != _lastVisibleCount)
            {
                _lastVisibleCount = visibleCount;
                int count = visibleCount;
                if (DispatcherQueue is { } queue) queue.TryEnqueue(() => onVisibleCountChanged(count));
                else onVisibleCountChanged(count);
            }
            return new Size(used, top + height);
        }

        private static void HideOverflow(UIElement item)
        {
            item.Opacity = 0;
            item.IsHitTestVisible = false;
            if (item is Control control) control.IsTabStop = false;
            item.Arrange(new Rect(0, 0, 0, 0));
        }
    }
}
