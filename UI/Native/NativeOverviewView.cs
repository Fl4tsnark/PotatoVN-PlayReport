using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using PotatoVN.PlayReport.Models;
using static PotatoVN.PlayReport.UI.Native.NativeTheme;
using static PotatoVN.PlayReport.UI.Native.NativeUiFactory;

namespace PotatoVN.PlayReport.UI.Native;

internal static class NativeOverviewView
{
    public static UIElement Build(PeriodViewPayloadDto payload, bool expanded, Action onToggleExpand, Action<string> openGame,
        Action<string, string> navigatePeriod, bool forExport = false)
    {
        var overview = payload.Overview!;
        string narrative = payload.HeroGame is { } hero
            ? $"累计收录 {overview.TotalLibraryGames} 部视觉小说、累计游玩 {payload.Games.Count} 部、标记玩过 {overview.CompletedGamesCount} 部；《{hero.Title}》以 {FormatInlineDuration(hero.Minutes)}（占总时长 {FormatPercent(hero.ShareRatio)}）成为你的生涯记忆坐标。"
            : payload.HeadlineInsight;
        var milestones = overview.Milestones;
        string peakDate = milestones.PeakDayDate.Length >= 10 ? milestones.PeakDayDate[2..10] : milestones.PeakDayDate;
        var highlights = Card(Stack(12, CardHeader("生涯高光里程碑", "镌刻在全库记录里的四个关键节点"), Tiles(2, 8,
            SubCard("启程初遇之日", milestones.FirstDateText, milestones.FirstGameTitle == "—" ? "—" : $"《{milestones.FirstGameTitle}》"),
            SubCard("单日最高肝度", FormatInlineDuration(milestones.PeakDayMinutes), $"{peakDate} · 《{milestones.PeakDayTopGame}》"),
            SubCard(milestones.PeakPeriodKicker, milestones.PeakPeriodLabel, milestones.PeakPeriodSub),
            SubCard("最长连续打卡", $"{milestones.LongestStreakDays} 天", milestones.LongestStreakRange))));
        var ranking = NativeHonorHall.BuildHonorHallCard(payload, "生涯作品殿堂 & Top 排行", "按全库累计时长（取日志与总时长较大值）排序" + (forExport ? "" : "，点击任意作品可跳转详情"),
            $"累计共 {payload.Games.Count} 部", "01 生涯之最", "占总时长", expanded, onToggleExpand, openGame, forExport);
        var habits = Card(Stack(12, CardHeader("全历史星期游玩习惯", "统计所有游玩日志在周一至周日的累计投入分布"),
            NativeCharts.WeekdayChart(payload), RhythmStrip(payload.RhythmComment)));
        return Stack(14, Masthead(payload, narrative), Split(Timeline(overview, navigatePeriod, forExport), highlights), ranking,
            Split(habits, NativeHonorHall.BuildAppreciationCard(payload, true, openGame, forExport)), NativeHonorHall.BuildFullPortraitRow(payload, true));
    }

    private static Border Timeline(OverviewDetailDto overview, Action<string, string> navigatePeriod, bool forExport)
    {
        bool yearly = overview.TimelineGranularity == "year";
        string title = yearly ? "历年游玩时长演进" : "生涯月度游玩走势";
        string subtitle = yearly ? "按自然年汇总每日日志时长" : "当前记录位于单一自然年内";
        if (!forExport) subtitle += yearly ? "，点击有记录年份柱体可直达该年年报" : "，点击有记录月份柱体可直达该月月报";
        string badge = overview.LegacyUnloggedMinutes > 0 ? $"不含 {FormatCompactAxis(overview.LegacyUnloggedMinutes)} 旧存档" : $"峰值：{overview.Milestones.PeakPeriodLabel}";
        var columns = overview.Timeline.Select(bucket =>
        {
            string tip = $"{bucket.Label} · {FormatInlineDuration(bucket.Minutes)}\n活跃 {bucket.ActiveDays} 天 · 游玩 {bucket.GamesCount} 部";
            if (bucket.TopGameTitle is { Length: > 0 }) tip += $"\n主打：《{bucket.TopGameTitle}》";
            if (bucket.Minutes > 0) tip += yearly ? $"\n点击直达 {bucket.DrillAnchor} 年度年鉴" : $"\n点击直达 {bucket.DrillAnchor.Replace("-", " 年 ")} 月月报";
            return new NativeBarColumn(bucket.Label, bucket.Minutes, bucket.IsPeak, tip, bucket.DrillMode, bucket.DrillAnchor,
                !yearly && string.CompareOrdinal(bucket.DrillAnchor, DateTime.Today.ToString("yyyy-MM")) > 0);
        }).ToArray();
        return Card(Stack(12, CardHeader(title, subtitle, badge), NativeCharts.BuildBarChart(columns, 144, navigatePeriod, maxBarWidth: yearly ? 52 : 30),
            RhythmStrip(TimelineComment(overview.Timeline, yearly))));
    }

    private static string TimelineComment(IReadOnlyList<OverviewTimelineBucketDto> items, bool yearly)
    {
        if (items.Count == 0) return "暂无游玩趋势演进数据。";
        var peak = items.MaxBy(item => item.Minutes)!;
        if (peak.Minutes <= 0) return "尚未记录到按日统计的游玩时长演进。";
        int count = items.Count(item => item.Minutes > 0);
        if (!yearly) return $"当前足迹分布于 {count} 个活跃月份，{peak.Label}以 {FormatInlineDuration(peak.Minutes)} 居全年之首。";
        var last = items[^1];
        if (items.Count < 2 || last.Minutes <= 0) return $"共跨越 {count} 个活跃年份，{peak.Label.Replace(" ", "")}以 {FormatInlineDuration(peak.Minutes)} 创生涯峰值。";
        var previous = items[^2];
        string label = last.Label.Replace(" ", "");
        string prior = previous.Label.Replace(" ", "");
        string total = FormatInlineDuration(last.Minutes);
        if (previous.Minutes <= 0) return $"{label}重启推作记录，累计投入 {total}（活跃 {last.ActiveDays} 天）。";
        string prefix = last.Key == DateTime.Today.Year.ToString() ? "截至目前，" + label : label;
        int delta = last.Minutes - previous.Minutes;
        double percent = Math.Round(100d * Math.Abs(delta) / previous.Minutes, MidpointRounding.AwayFromZero);
        if (Math.Abs(delta) < 30 || percent == 0) return $"{prefix}投入 {total}，与 {prior}基本持平（活跃 {last.ActiveDays} 天）。";
        return delta > 0 ? $"{prefix}较 {prior}增长 {percent}%（+{FormatInlineDuration(delta)}），累计活跃 {last.ActiveDays} 天。"
            : $"{prefix}已投入 {total}，较 {prior}低 {percent}%（-{FormatInlineDuration(-delta)}）。";
    }
}
