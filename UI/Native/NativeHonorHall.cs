using Microsoft.UI.Composition;
using Microsoft.UI.Composition.SystemBackdrops;
using Microsoft.UI.Text;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Controls.Primitives;
using Microsoft.UI.Xaml.Media;
using PotatoVN.PlayReport.Models;
using static PotatoVN.PlayReport.UI.Native.NativeTheme;
using static PotatoVN.PlayReport.UI.Native.NativeUiFactory;

namespace PotatoVN.PlayReport.UI.Native;

internal static class NativeHonorHall
{
    private static Border Divider() => new() { Height = 1, Background = GetBrush(null, Stroke) };

    private static Button GameButton(UIElement content, string id, string tooltip, Action<string> openGame)
    {
        var button = new Button
        {
            Content = content, Background = new SolidColorBrush(Microsoft.UI.Colors.Transparent),
            HorizontalContentAlignment = HorizontalAlignment.Stretch, HorizontalAlignment = HorizontalAlignment.Stretch,
            VerticalAlignment = VerticalAlignment.Stretch, CornerRadius = new CornerRadius(6),
            BorderThickness = new Thickness(0), Padding = new Thickness(3)
        };
        ToolTipService.SetToolTip(button, tooltip);
        button.Click += (_, _) => openGame(id);
        return button;
    }

    private static string Days(PeriodGameStatDto game) => game.ActiveDays > 0 ? $"活跃 {game.ActiveDays} 天" : "历史累计";

    private static string Average(PeriodGameStatDto game) => FormatInlineDuration(
        (int)Math.Round((double)game.Minutes / Math.Max(1, game.ActiveDays), MidpointRounding.AwayFromZero));

    private static Button Champion(PeriodGameStatDto game, string kicker, string prefix, Action<string> openGame, bool weekly = false)
    {
        var title = Text(game.Title, 17, Primary, FontWeights.SemiBold);
        title.MaxLines = 2;
        title.TextTrimming = TextTrimming.CharacterEllipsis;
        var status = QuietStatus(game.PlayStatus, game.PlayStatusLabel);
        if (game.ActiveDays > 0) status.Children.Add(Line($" · 日均 {Average(game)}", 11.5));
        var parts = FormatDurationParts(game.Minutes);
        var rating = QuietRating(game.RatingValue, game.RatingIsPersonal);
        var rank = Line(kicker, 12, Accent, true);
        string active = weekly ? $"本周陪伴 {game.ActiveDays} 天" : Days(game);
        var details = Stack(6, rating is null ? rank : Pair(rank, rating), title, Line($"{game.Developer} · {active}"), status,
            Pair(Metric(parts.Num, parts.Unit, 23), Line($"{prefix} {FormatPercent(game.ShareRatio)}")), MonoProgressBar(game.ShareRatio));
        var row = Pair(Cover(game.CoverUrl, 96, 134), details, 0, 1, 12);
        return GameButton(row, game.Id, $"点击查看《{game.Title}》详情", openGame);
    }

    private static Button RankingRow(PeriodGameStatDto game, Action<string> openGame, string? sharePrefix = null)
    {
        bool ladder = sharePrefix is not null;
        var rank = Line($"{game.Rank:00}", 13, Muted, true);
        var cover = Cover(game.CoverUrl, ladder ? 48 : 34, ladder ? 64 : 46);
        var title = Line(game.Title, ladder ? 14 : 13, Primary, true);
        var metadata = Row(6, QuietStatus(game.PlayStatus, game.PlayStatusLabel));
        if (QuietRating(game.RatingValue, game.RatingIsPersonal) is { } rating) metadata.Children.Add(rating);
        var developer = Line(ladder ? game.Developer : $"{game.Developer} · {Days(game)}", 11.5);
        var meta = Pair(developer, metadata, spacing: 5);
        var duration = Line(FormatInlineDuration(game.Minutes), 13, Primary, true);
        var share = Line($"{sharePrefix ?? "占"} {FormatPercent(game.ShareRatio)}", 11.5);
        FrameworkElement body;
        if (ladder)
        {
            double opacity = game.Rank switch { 2 => 0.88, 3 => 0.68, _ => 0.50 };
            body = Stack(5, Pair(title, Row(9, duration, share)), meta, MonoProgressBar(game.ShareRatio, opacity));
        }
        else
        {
            duration.HorizontalAlignment = share.HorizontalAlignment = HorizontalAlignment.Right;
            body = Pair(Stack(4, title, meta), Stack(3, duration, share));
        }
        var row = Pair(Row(9, rank, cover), body, 0, 1, 10);
        return GameButton(row, game.Id, $"点击查看《{game.Title}》详情\n{game.Developer} · {Days(game)}", openGame);
    }

    private static void AddDirectory(StackPanel content, IReadOnlyList<PeriodGameStatDto> games, bool weekly,
        bool expanded, Action onToggleExpand, Action<string> openGame, bool forExport)
    {
        int start = weekly ? 1 : 4;
        int limit = weekly ? 6 : 8;
        var rows = games.Take(expanded ? games.Count : limit).Skip(start).Select(game => RankingRow(game, openGame)).ToArray();
        if (rows.Length == 0) return;
        content.Children.Add(Divider());
        if (weekly) content.Children.Add(Pair(Line("本周同游作品", 13, Primary, true), Line($"其余 {games.Count - 1} 部")));
        if (weekly || rows.Length == 1) content.Children.Add(Stack(4, rows));
        else
        {
            var directory = Tiles(2, 6, rows);
            directory.SizeChanged += (_, args) =>
            {
                int columns = args.NewSize.Width < 760 ? 1 : 2;
                if (directory.ColumnDefinitions.Count == columns) return;
                if (columns == 1) directory.ColumnDefinitions.RemoveAt(1);
                else directory.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
                directory.RowDefinitions.Clear();
                for (int index = 0; index < rows.Length; index++)
                {
                    if (index % columns == 0) directory.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
                    Grid.SetColumn(rows[index], index % columns);
                    Grid.SetRow(rows[index], index / columns);
                }
            };
            content.Children.Add(directory);
        }
        if (games.Count <= limit) return;
        if (forExport)
        {
            var caption = Line($"另有 {games.Count - limit} 部作品未展开（共 {games.Count} 部）", 12, Muted);
            caption.HorizontalAlignment = HorizontalAlignment.Center;
            content.Children.Add(caption);
            return;
        }
        var toggle = new Button
        {
            Content = expanded ? weekly ? "收起完整列表" : "收起完整目录" : $"展开其余 {games.Count - limit} 部作品（共 {games.Count} 部）",
            FontSize = 12, HorizontalAlignment = HorizontalAlignment.Center, Background = GetBrush(null, Surface)
        };
        toggle.Click += (_, _) => onToggleExpand();
        content.Children.Add(toggle);
    }

    public static Border BuildWeeklyRanking(PeriodViewPayloadDto payload, bool expanded, Action onToggleExpand, Action<string> openGame, bool forExport)
    {
        var games = payload.Games;
        var content = Stack(12, CardHeader("本周游玩排行", forExport ? null : "点击任意作品卡片可直达详情页", $"本周共 {games.Count} 部"));
        if (games.Count == 0) return Card(content);
        var hero = games[0];
        content.Children.Add(Card(Champion(hero, "01 本周最常玩", "占本周", openGame, weekly: true), true));
        if (games.Count > 1) AddDirectory(content, games, true, expanded, onToggleExpand, openGame, forExport);
        else content.Children.Add(Card(Stack(5, Text("100% 专一沉浸周期", 13, Primary, FontWeights.SemiBold),
            Text($"单作活跃日均 {Average(hero)} · 独享本周全部推作时光", 12, Secondary)), true));
        return Card(content);
    }

    public static Border BuildHonorHallCard(PeriodViewPayloadDto payload, string title, string subtitle, string countBadge,
        string champKicker, string sharePrefix, bool expanded, Action onToggleExpand, Action<string> openGame, bool forExport = false)
    {
        var games = payload.Games;
        var content = Stack(14, CardHeader(title, subtitle, countBadge));
        if (games.Count == 0) return Card(content);
        var hero = games[0];
        var champion = Champion(hero, champKicker, sharePrefix, openGame);
        if (games.Count == 1)
        {
            bool logged = hero.ActiveDays > 0;
            var tiles = Tiles(3, 8,
                SubCard(logged ? "单作活跃日均" : "累计投入时长", Average(hero), logged ? "活跃日投入强度" : "历史累计统计"),
                SubCard(logged ? "陪伴活跃密度" : "全盘时长占比", logged ? $"{hero.ActiveDays} / {payload.Kpi.ActiveDays} 天" : FormatPercent(hero.ShareRatio), "独享全部推作时光"),
                SubCard("主创制作会社", string.IsNullOrWhiteSpace(hero.Developer) ? "未知会社" : hero.Developer, "100% 专一沉浸"));
            tiles.VerticalAlignment = VerticalAlignment.Center;
            content.Children.Add(Split(champion, tiles, 1, 1.35, 860));
        }
        else
        {
            var ladder = new Grid { RowSpacing = 5 };
            foreach (var game in games.Skip(1).Take(3))
            {
                ladder.RowDefinitions.Add(new RowDefinition { Height = new GridLength(1, GridUnitType.Star) });
                Place(ladder, RankingRow(game, openGame, sharePrefix), 0, ladder.RowDefinitions.Count - 1);
            }
            content.Children.Add(Split(Card(champion, true), ladder, 1, 1.35, 860));
            AddDirectory(content, games, false, expanded, onToggleExpand, openGame, forExport);
        }
        return Card(content);
    }

    private static StackPanel Proportion(string label, string detail, double ratio, int index)
    {
        var row = Stack(6, Pair(Line(label, 12.5, Primary, true), Line(detail, 11.5)), MonoProgressBar(ratio, MonoSteps[index]));
        ToolTipService.SetToolTip(row, $"{label}\n{detail}");
        return row;
    }

    private static StackPanel Studios(PeriodViewPayloadDto payload, int limit, string empty)
    {
        var list = Stack(12);
        foreach (var studio in payload.Studios.Take(limit))
        {
            int index = list.Children.Count;
            string more = studio.GamesCount > 1 ? $"等 {studio.GamesCount} 部" : "";
            list.Children.Add(Proportion($"{index + 1}. {studio.Name} 《{studio.RepresentativeGame}》{more}",
                $"{FormatInlineDuration(studio.Minutes)} · 占 {FormatPercent(studio.ShareRatio)}", studio.ShareRatio, index));
        }
        if (list.Children.Count == 0) list.Children.Add(Text(empty, 12, Muted));
        return list;
    }

    private static Panel TagChips(IEnumerable<TagStatDto> tags) => Wrap(tags.Take(10).Select(tag =>
        Pill($"#{tag.Name}  {FormatCompactAxis(tag.Minutes)}")));

    public static Border BuildPeriodPortraitCard(PeriodViewPayloadDto payload, string periodWord)
    {
        var header = CardHeader($"{periodWord}会社与题材印记", $"按{periodWord}实际投入时长汇总主创会社占比与高频题材偏好",
            $"会社 {payload.Studios.Count} 家 · 题材 {payload.Tags.Count} 项");
        var studios = Stack(12, Pair(Line("主创会社投入", 13, Primary, true), Line($"按{periodWord}时长占比")),
            Studios(payload, 5, $"{periodWord}游玩作品暂未登记制作会社信息"));
        var tags = Stack(12, Pair(Line("高频题材 Tag 画像", 13, Primary, true), Line("按作品游玩时长加权")),
            payload.Tags.Count == 0 ? Text($"{periodWord}游玩作品暂未包含题材标签", 12, Muted) : TagChips(payload.Tags));
        return Card(Stack(15, header, Split(studios, tags, 1, 1, 720)));
    }

    public static Grid BuildFullPortraitRow(PeriodViewPayloadDto payload, bool isOverview)
    {
        string prefix = isOverview ? "生涯" : "";
        var studios = Stack(14, CardHeader(prefix + "偏爱制作会社 Top 榜", isOverview ? "按全历史累计游玩时长汇总" : "按本年度实际投入时长汇总"),
            Studios(payload, 6, isOverview ? "暂无制作会社统计数据" : "本年度暂无制作会社统计数据"));
        var tags = Stack(12, CardHeader(prefix + "高频题材 Tag 画像", isOverview ? "已自动剔除平台通用标签，按全历史时长加权" : "已自动剔除平台通用标签，按游玩时长加权"));
        foreach (var tag in payload.Tags.Take(4))
            tags.Children.Add(Proportion($"# {tag.Name} ({tag.GamesCount} 部)", $"{FormatInlineDuration(tag.Minutes)} · 覆盖 {FormatPercent(tag.WeightRatio)}",
                tag.WeightRatio, tags.Children.Count - 1));
        if (payload.Tags.Count > 4) tags.Children.Add(TagChips(payload.Tags.Skip(4)));
        if (payload.Tags.Count == 0) tags.Children.Add(Text(isOverview ? "作品库暂未包含题材标签" : "本年度作品暂未包含题材标签", 12, Muted));
        return Split(Card(studios), Card(tags), 1, 1, 760);
    }

    public static Border BuildAppreciationCard(PeriodViewPayloadDto payload, bool isOverview, Action<string> openGame, bool forExport = false)
    {
        var summary = payload.Appreciation;
        int library = payload.Overview?.TotalLibraryGames ?? 0;
        var content = Stack(11, isOverview ? CardHeader("全库鉴赏与收藏分布", $"覆盖 PotatoVN 游戏库全部 {library} 部作品")
            : CardHeader("本月鉴赏概览", "游玩状态构成、评分与新入库记录"));
        var segments = new Grid { Height = 6, ColumnSpacing = 1, CornerRadius = new CornerRadius(3) };
        var legend = new List<UIElement>();
        foreach (var status in summary.StatusDistribution.Where(status => status.Count > 0))
        {
            segments.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(status.Count, GridUnitType.Star) });
            var segment = new Border { Background = new SolidColorBrush(StatusColor(status.Status)), Opacity = 0.8 };
            ToolTipService.SetToolTip(segment, $"{NormalizeStatusLabel(status.Status, status.Label)}: {status.Count} 部");
            Place(segments, segment, legend.Count);
            legend.Add(Row(4, QuietStatus(status.Status, status.Label), Line(status.Count.ToString(), 11.5, Primary, true)));
        }
        content.Children.Add(segments);
        content.Children.Add(Wrap(legend));
        string ratingLabel = summary.AverageRating is > 0
            ? $"{(isOverview ? "全库" : "")}{(summary.RatingIsPersonal ? "个人" : "综合")}均分 ({summary.RatedCount} 部)"
            : isOverview ? "全库作品均分" : "本月游玩作品均分";
        var rating = QuietRating(summary.AverageRating, summary.RatingIsPersonal) ?? Line("暂无评分");
        rating.FontSize = 15;
        int completed = payload.Overview?.CompletedGamesCount ?? payload.Kpi.CompletedInPeriodCount;
        content.Children.Add(Tiles(2, 8, Card(Stack(5, Text(ratingLabel, 12, Secondary), rating), true),
            SubCard(isOverview ? "全库玩过 / 已玩" : "玩过 / 本月游玩", $"{completed} / {payload.Games.Count} 部")));
        FrameworkElement addedHeaderRight;
        Action<int>? onChipsMeasured = null;
        if (isOverview)
        {
            addedHeaderRight = Line($"全库 {library} 部");
        }
        else if (!forExport && summary.NewAddedGames.Count > 2)
        {
            var staticLabel = Line($"共 {payload.Kpi.NewAddedCount} 部");
            var flyoutButton = BuildNewAddedFlyoutButton(summary.NewAddedGames, openGame);
            flyoutButton.Visibility = Visibility.Collapsed;
            var host = new Grid { VerticalAlignment = VerticalAlignment.Center };
            host.Children.Add(staticLabel);
            host.Children.Add(flyoutButton);
            addedHeaderRight = host;
            int totalAdded = summary.NewAddedGames.Count;
            onChipsMeasured = visibleCount =>
            {
                bool hasMore = visibleCount < totalAdded;
                flyoutButton.Visibility = hasMore ? Visibility.Visible : Visibility.Collapsed;
                staticLabel.Visibility = hasMore ? Visibility.Collapsed : Visibility.Visible;
            };
        }
        else
        {
            addedHeaderRight = Line($"共 {payload.Kpi.NewAddedCount} 部");
        }
        content.Children.Add(Pair(Line(isOverview ? "最近入库作品" : "本月新入库作品", 12, Primary, true), addedHeaderRight));
        var chips = new List<UIElement>();
        foreach (var game in summary.NewAddedGames.Take(12))
        {
            var title = Line(game.Title, 11.5);
            title.MaxWidth = 120;
            var chip = GameButton(Row(6, Cover(game.CoverUrl, 20, 26), title), game.Id, $"{game.Title} ({game.DateText})", openGame);
            chip.Background = GetBrush(null, Surface);
            chips.Add(chip);
        }
        content.Children.Add(chips.Count == 0
            ? Text(isOverview ? "暂无入库日期记录" : "本月暂未购入或登记新作品", 12, Muted)
            : Wrap(chips, maxRows: 2, onVisibleCountChanged: onChipsMeasured));
        return Card(content);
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

    private static Button BuildNewAddedFlyoutButton(IReadOnlyList<SimpleGameBadgeDto> games, Action<string> openGame)
    {
        var listPanel = Stack(4);
        var scroller = new ScrollViewer
        {
            MaxHeight = 360,
            VerticalScrollBarVisibility = ScrollBarVisibility.Auto,
            HorizontalScrollBarVisibility = ScrollBarVisibility.Disabled,
            Content = listPanel
        };
        var flyoutRoot = Stack(10,
            Pair(Line("本月新入库作品", 13, Primary, true), Line($"共 {games.Count} 部", 11.5, Muted)),
            scroller);
        flyoutRoot.Width = 300;
        flyoutRoot.RequestedTheme = CurrentTheme;
        bool isLight = CurrentTheme == ElementTheme.Light;
        bool supportsAcrylic = DesktopAcrylicController.IsSupported();
        Brush presenterBg = supportsAcrylic
            ? new SolidColorBrush(Microsoft.UI.Colors.Transparent)
            : new SolidColorBrush(isLight ? Windows.UI.Color.FromArgb(255, 243, 243, 246) : Windows.UI.Color.FromArgb(255, 32, 32, 38));
        var presenterStyle = new Style(typeof(FlyoutPresenter));
        presenterStyle.Setters.Add(new Setter(FrameworkElement.RequestedThemeProperty, CurrentTheme));
        presenterStyle.Setters.Add(new Setter(Control.BackgroundProperty, presenterBg));
        presenterStyle.Setters.Add(new Setter(Control.PaddingProperty, new Thickness(14, 12, 14, 12)));
        presenterStyle.Setters.Add(new Setter(Control.CornerRadiusProperty, new CornerRadius(8)));
        presenterStyle.Setters.Add(new Setter(Control.BorderBrushProperty, new SolidColorBrush(
            isLight ? Windows.UI.Color.FromArgb(22, 0, 0, 0) : Windows.UI.Color.FromArgb(18, 255, 255, 255))));
        presenterStyle.Setters.Add(new Setter(Control.BorderThicknessProperty, new Thickness(1)));
        presenterStyle.Setters.Add(new Setter(ScrollViewer.VerticalScrollBarVisibilityProperty, ScrollBarVisibility.Disabled));
        presenterStyle.Setters.Add(new Setter(ScrollViewer.HorizontalScrollBarVisibilityProperty, ScrollBarVisibility.Disabled));
        var flyout = new Flyout
        {
            Content = flyoutRoot,
            Placement = FlyoutPlacementMode.TopEdgeAlignedRight,
            ShouldConstrainToRootBounds = false,
            FlyoutPresenterStyle = presenterStyle
        };
        if (supportsAcrylic)
        {
            flyout.SystemBackdrop = new FlyoutDesktopAcrylicBackdrop(isLight);
        }
        bool populated = false;
        flyout.Opening += (_, _) =>
        {
            if (populated) return;
            populated = true;
            foreach (var game in games)
            {
                var row = Pair(Cover(game.CoverUrl, 28, 38),
                    Stack(2, Line(game.Title, 12.5, Primary, true), Line(game.DateText, 11, Muted)), 0, 1, 10);
                var item = GameButton(row, game.Id, $"点击查看《{game.Title}》详情", id =>
                {
                    flyout.Hide();
                    openGame(id);
                });
                item.Padding = new Thickness(6, 5, 6, 5);
                listPanel.Children.Add(item);
            }
        };
        var chevron = new FontIcon { Glyph = "\uE76C", FontSize = 9, Foreground = GetBrush(null, Muted), VerticalAlignment = VerticalAlignment.Center };
        var button = new Button
        {
            Content = Row(4, Line($"查看全部 {games.Count} 部", 11.5, Secondary), chevron),
            Background = GetBrush(null, Surface),
            BorderThickness = new Thickness(0),
            Padding = new Thickness(8, 3, 6, 3),
            CornerRadius = new CornerRadius(12),
            VerticalAlignment = VerticalAlignment.Center,
            Flyout = flyout
        };
        ToolTipService.SetToolTip(button, $"查看本月全部 {games.Count} 部新入库作品");
        return button;
    }
}
