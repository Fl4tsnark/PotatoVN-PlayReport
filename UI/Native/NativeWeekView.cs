using Microsoft.UI.Xaml;
using PotatoVN.PlayReport.Models;
using static PotatoVN.PlayReport.UI.Native.NativeTheme;
using static PotatoVN.PlayReport.UI.Native.NativeUiFactory;

namespace PotatoVN.PlayReport.UI.Native;

internal static class NativeWeekView
{
    public static UIElement Build(PeriodViewPayloadDto payload, bool expanded, Action onToggleExpand, Action<string> openGame, bool forExport = false)
    {
        var peak = payload.Days.MaxBy(day => day.TotalMinutes);
        int weekdays = payload.Days.Where(day => day.WeekdayIndex < 5).Sum(day => day.TotalMinutes);
        int weekend = payload.Days.Where(day => day.WeekdayIndex >= 5).Sum(day => day.TotalMinutes);
        string split = weekdays > 0 && weekend > 0 ? $"平日 {FormatCompactAxis(weekdays)} · 周末 {FormatCompactAxis(weekend)}"
            : weekend > 0 ? $"集中于周末 ({FormatCompactAxis(weekend)})" : $"集中于工作日 ({FormatCompactAxis(weekdays)})";
        var pulse = Tiles(3, 8,
            SubCard("单日最高投入", peak is null ? "暂无峰值" : $"{peak.Label} · {FormatInlineDuration(peak.TotalMinutes)}"),
            SubCard("时段重心分布", split),
            SubCard("活跃打卡节奏", $"{payload.Kpi.ActiveDays} / {payload.Kpi.ElapsedCalendarDays} 天已打卡"));
        var rhythm = Card(Stack(13, CardHeader("本周每日节奏", forExport ? "周一至周日每日投入走势" : "周一至周日每日投入走势，悬停柱体查看当日作品明细", "自然周 · 7 Days"),
            pulse, NativeCharts.DailyChart(payload.Days, false), RhythmStrip(payload.RhythmComment)));
        var ranking = NativeHonorHall.BuildWeeklyRanking(payload, expanded, onToggleExpand, openGame, forExport);
        return Stack(14, Split(rhythm, ranking, breakpoint: 920), NativeHonorHall.BuildPeriodPortraitCard(payload, "本周"));
    }
}
