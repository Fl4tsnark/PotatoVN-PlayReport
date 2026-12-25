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
        var highlights = FillCard(CardHeader("生涯高光里程碑", "镌刻在全库记录里的四个关键节点"), EqualTiles(2, 8,
            SubCard("启程初遇之日", milestones.FirstDateText, milestones.FirstGameTitle == "—" ? "—" : $"《{milestones.FirstGameTitle}》"),
            SubCard("单日最高肝度", FormatInlineDuration(milestones.PeakDayMinutes), $"{peakDate} · 《{milestones.PeakDayTopGame}》"),
            SubCard(milestones.PeakPeriodKicker, milestones.PeakPeriodLabel, milestones.PeakPeriodSub),
            SubCard("最长连续打卡", $"{milestones.LongestStreakDays} 天", milestones.LongestStreakRange)));
        var ranking = NativeHonorHall.BuildHonorHallCard(payload, "总游玩排行",
            $"累计共 {payload.Games.Count} 部", "01 生涯之最", "占总时长", expanded, onToggleExpand, openGame, forExport);
        var weekdayChart = NativeCharts.WeekdayChart(payload);
        weekdayChart.VerticalAlignment = VerticalAlignment.Center;
        var habits = FillCard(CardHeader("全历史星期游玩习惯", "统计所有游玩日志在周一至周日的累计投入分布"),
            weekdayChart, 12, RhythmStrip(payload.RhythmComment));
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
            if (bucket.Minutes > 0) tip += yearly ? $"\n点击直达 {bucket.DrillAnchor} 年年报" : $"\n点击直达 {bucket.DrillAnchor.Replace("-", " 年 ")} 月月报";
            return new NativeBarColumn(bucket.Label, bucket.Minutes, bucket.IsPeak, tip, bucket.DrillMode, bucket.DrillAnchor,
                !yearly && string.CompareOrdinal(bucket.DrillAnchor, DateTime.Today.ToString("yyyy-MM")) > 0);
        }).ToArray();
        var chart = NativeCharts.BuildBarChart(columns, NativeCharts.MilestoneChartPlotHeight, navigatePeriod, maxBarWidth: yearly ? 52 : 30);
        chart.VerticalAlignment = VerticalAlignment.Bottom;
        return FillCard(CardHeader(title, subtitle, badge), chart);
    }
}
