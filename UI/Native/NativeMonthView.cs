using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Controls.Primitives;
using PotatoVN.PlayReport.Models;
using static PotatoVN.PlayReport.UI.Native.NativeTheme;
using static PotatoVN.PlayReport.UI.Native.NativeUiFactory;

namespace PotatoVN.PlayReport.UI.Native;

internal static class NativeMonthView
{
    public static UIElement Build(PeriodViewPayloadDto payload, bool expanded, Action onToggleExpand, Action<string> openGame,
        Action<string, string> navigatePeriod, string chartStyle, Action<string> changeStyle, bool forExport = false)
    {
        var ranking = NativeHonorHall.BuildHonorHallCard(payload, "本月游玩排行", forExport ? "按当月实际投入时长排序" : "按当月实际投入时长排序，点击任意作品可直达详情页",
            $"本月共 {payload.Games.Count} 部", "01 本月最常玩", "占全月", expanded, onToggleExpand, openGame, forExport);
        var rhythm = Split(BuildRhythm(payload, navigatePeriod, forExport), NativeHonorHall.BuildAppreciationCard(payload, false, openGame, forExport));
        return Stack(14, BuildFootprint(payload, chartStyle, changeStyle, forExport), ranking, rhythm, NativeHonorHall.BuildPeriodPortraitCard(payload, "本月"));
    }

    private static Border BuildFootprint(PeriodViewPayloadDto payload, string chartStyle, Action<string> changeStyle, bool forExport)
    {
        ToggleButton Toggle(string label, string style)
        {
            bool selected = style == chartStyle;
            var button = new ToggleButton
            {
                Content = label, FontSize = 12, IsChecked = selected, Padding = new Thickness(10, 5, 10, 5),
                BorderBrush = GetBrush(null, selected ? "AccentFillColorDefaultBrush" : Stroke)
            };
            button.Click += (_, _) =>
            {
                if (selected) button.IsChecked = true;
                else changeStyle(style);
            };
            return button;
        }
        bool calendar = chartStyle == "calendar";
        UIElement controls = forExport ? Pill(calendar ? "月历热力图" : "每日柱状图") : Row(4, Toggle("每日柱状图", "bars"), Toggle("月历热力图", "calendar"));
        var header = CardHeader("当月每日足迹", $"全月 {payload.Days.Count} 天每日投入走势与节奏分布", rightControl: controls);
        var peak = payload.Days.Where(day => !day.IsFuture).MaxBy(day => day.TotalMinutes);
        string summary = peak is null ? "本月暂无游玩记录"
            : $"单日峰值 {payload.Anchor[5..]}.{peak.DayOfMonth:00} {NativeCharts.Weekdays[peak.WeekdayIndex]}（{FormatInlineDuration(peak.TotalMinutes)}）· 本月活跃 {payload.Kpi.ActiveDays} / {payload.Kpi.ElapsedCalendarDays} 天";
        var stage = new Grid { Height = NativeCharts.MonthStageHeight };
        stage.Children.Add(calendar ? NativeCharts.BuildMonthCalendarHeatmap(payload.Days) : NativeCharts.DailyChart(payload.Days, true));
        var legend = NativeCharts.BuildHeatLegend();
        legend.Opacity = calendar ? 1 : 0;
        legend.IsHitTestVisible = false;
        var hint = Line(calendar ? "悬停日期查看当日明细" : "悬停柱体查看当日明细", 11, Muted);
        if (forExport) hint.Visibility = Visibility.Collapsed;
        var footer = Pair(Pair(Dot(AccentBrushWithOpacity(1)), Text(summary, 12, Secondary), 0, 1), Row(10, legend, hint));
        return Card(Stack(13, header, stage, footer));
    }

    private static Border BuildRhythm(PeriodViewPayloadDto payload, Action<string, string> navigatePeriod, bool forExport)
    {
        var today = DateOnly.FromDateTime(DateTime.Today);
        var weeks = payload.MonthWeeks.Select(week =>
        {
            bool future = DateOnly.TryParse(week.Anchor, out var monday) && monday > today;
            string tip = $"{week.Label} ({week.Sublabel}) · {FormatInlineDuration(week.Minutes)} ({week.ActiveDays} 天活跃)";
            return new NativeBarColumn(week.Label, week.Minutes, week.IsPeak, future ? tip : tip + "\n点击跳转对应自然周周报", "week", week.Anchor, future);
        }).ToArray();
        var weekChart = Stack(9, Pair(Line("月内按周推进", 12, Primary, true), Line(forExport ? "按周汇总" : "点击周柱进周报", 11, Muted)),
            NativeCharts.BuildMiniBarChart(weeks, drillDown: navigatePeriod));
        var weekdayChart = Stack(9, Pair(Line("周一至周日习惯分布", 12, Primary, true), Line("按星期汇总", 11, Muted)), NativeCharts.WeekdayChart(payload));
        var chartsSplit = Split(weekChart, weekdayChart, 1, 1, 420);
        chartsSplit.ColumnSpacing = 20;
        return Card(Stack(14, CardHeader("月内节奏与星期习惯", $"W1–W{weeks.Length} 周推进走势{(forExport ? "" : "（点击周柱跳转周报）")}与周一至周日分布对比"),
            chartsSplit, RhythmStrip(payload.RhythmComment)));
    }
}
