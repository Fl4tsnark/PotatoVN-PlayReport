using Microsoft.UI.Text;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using PotatoVN.PlayReport.Models;
using static PotatoVN.PlayReport.UI.Native.NativeTheme;
using static PotatoVN.PlayReport.UI.Native.NativeUiFactory;

namespace PotatoVN.PlayReport.UI.Native;

internal static class NativeMonthView
{
    public static UIElement Build(PeriodViewPayloadDto payload, bool expanded, Action onToggleExpand, Action<string> openGame,
        Action<string, string> navigatePeriod, string chartStyle, Action<string> changeStyle, bool forExport = false)
    {
        var ranking = NativeHonorHall.BuildHonorHallCard(payload, "本月游玩排行",
            $"本月共 {payload.Games.Count} 部", "01 本月最常玩", "占本月", expanded, onToggleExpand, openGame, forExport);
        var rhythm = Split(BuildRhythm(payload, navigatePeriod, forExport), NativeHonorHall.BuildAppreciationCard(payload, false, openGame, forExport));
        return Stack(14, BuildFootprint(payload, chartStyle, changeStyle, forExport), ranking, rhythm, NativeHonorHall.BuildPeriodPortraitCard(payload, "本月"));
    }

    private static Border BuildFootprint(PeriodViewPayloadDto payload, string chartStyle, Action<string> changeStyle, bool forExport)
    {
        Button Segment(string label, string style)
        {
            bool selected = style == chartStyle;
            var button = StyleSubtleButton(new Button
            {
                Content = label, FontSize = 12, Padding = new Thickness(10, 5, 10, 5),
                FontWeight = selected ? FontWeights.SemiBold : FontWeights.Normal,
                Foreground = GetBrush(null, selected ? Primary : Secondary)
            });
            if (selected)
            {
                var activeBg = GetBrush(null, "SubtleFillColorSecondaryBrush");
                button.Background = activeBg;
                button.Resources["ButtonBackground"] = activeBg;
            }
            button.Click += (_, _) => { if (!selected) changeStyle(style); };
            return button;
        }
        bool calendar = chartStyle == "calendar";
        UIElement controls = forExport
            ? Pill(calendar ? "月历热力图" : "每日柱状图")
            : Row(4, Segment("每日柱状图", "bars"), Segment("月历热力图", "calendar"));
        var header = CardHeader("当月每日足迹", "本月每日投入走势与节奏分布", rightControl: controls);
        var stage = new Grid { Height = NativeCharts.MonthStageHeight };
        stage.Children.Add(calendar ? NativeCharts.BuildMonthCalendarHeatmap(payload.Days) : NativeCharts.DailyChart(payload.Days, true));
        return Card(Stack(13, header, stage));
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
        chartsSplit.VerticalAlignment = VerticalAlignment.Center;
        return FillCard(CardHeader("月内节奏与星期习惯", $"W1–W{weeks.Length} 周推进走势{(forExport ? "" : "（点击周柱跳转周报）")}与周一至周日分布对比"),
            chartsSplit, 14, RhythmStrip(payload.RhythmComment));
    }
}
