using Microsoft.UI.Xaml;
using PotatoVN.PlayReport.Models;
using static PotatoVN.PlayReport.UI.Native.NativeTheme;
using static PotatoVN.PlayReport.UI.Native.NativeUiFactory;

namespace PotatoVN.PlayReport.UI.Native;

internal static class NativeYearView
{
    public static UIElement Build(PeriodViewPayloadDto payload, bool expanded, Action onToggleExpand, Action<string> openGame,
        Action<string, string> navigatePeriod, bool forExport = false)
    {
        string narrative = payload.HeroGame is { } hero
            ? $"这一年在 {payload.Games.Count} 部视觉小说中留下了 {payload.Kpi.CompletedInPeriodCount} 部「玩过」记录，每个活跃日平均投入 {FormatInlineDuration(payload.Kpi.ActiveDailyAvgMinutes)}；《{hero.Title}》以 {FormatInlineDuration(hero.Minutes)} 成为年度记忆锚点。"
            : payload.HeadlineInsight;
        var calendar = Card(Stack(12, CardHeader("全年推作日历热力图", $"{payload.Anchor} 年累计 {payload.Kpi.ActiveDays} 个活跃日" + (forExport ? "" : "，悬停任意方格检视当日作品记录"),
            rightControl: NativeCharts.BuildHeatLegend()), NativeCharts.BuildAnnualHeatmap(payload.Days)));
        var milestones = payload.Milestones ?? new AnnualMilestonesDto();
        var columns = payload.Months.Select(month =>
        {
            string tip = $"{payload.Anchor} 年 {month.Label} · {FormatInlineDuration(month.Minutes)}\n活跃天数：{month.ActiveDays} 天 · 游玩 {month.GamesCount} 部";
            if (month.TopGameTitle is { Length: > 0 }) tip += $"\n当月最多：《{month.TopGameTitle}》";
            if (month.Minutes > 0) tip += $"\n点击跳转 {payload.Anchor} 年 {month.Month} 月月报";
            return new NativeBarColumn(month.Label, month.Minutes, month.IsPeak, tip, "month", $"{payload.Anchor}-{month.Month:00}",
                payload.IsCurrentPeriod && month.Month > DateTime.Today.Month);
        }).ToArray();
        var trend = Card(Stack(12, CardHeader("12 个月游玩趋势", forExport ? "高亮全年峰值月份" : "高亮全年峰值月份，点击有记录月份柱体可直达该月月报", $"峰值：{milestones.PeakMonthLabel}"),
            NativeCharts.BuildBarChart(columns, drillDown: navigatePeriod)));
        var highlights = Card(Stack(12, CardHeader("年度高光里程碑", "这一年最值得铭记的四个时刻"), Tiles(2, 8,
            SubCard("单日最高肝度", FormatInlineDuration(milestones.PeakDayMinutes), $"{CompactDate(milestones.PeakDayDate)} · 《{milestones.PeakDayTopGame}》"),
            SubCard("最活跃月份", milestones.PeakMonthLabel, $"{FormatInlineDuration(milestones.PeakMonthMinutes)} · 活跃 {milestones.PeakMonthActiveDays} 天"),
            SubCard("最长连续打卡", $"{milestones.LongestStreakDays} 天", CompactDate(milestones.LongestStreakRange)),
            SubCard("全年玩过记录", $"{milestones.CompletedCount} 部玩过", $"共游玩 {milestones.PlayedCount} 部 · 新入库 {milestones.NewAddedCount} 部"))));
        var ranking = NativeHonorHall.BuildHonorHallCard(payload, "年度作品殿堂 & Top 排行", $"属于你 {payload.Anchor} 年的个人荣誉殿堂" + (forExport ? "" : "，点击任意作品可跳转详情"),
            $"年度共 {payload.Games.Count} 部", "01 年度桂冠", "占全年", expanded, onToggleExpand, openGame, forExport);
        return Stack(14, Masthead(payload, narrative), calendar, Split(trend, highlights), ranking, NativeHonorHall.BuildFullPortraitRow(payload, false));
    }
}
