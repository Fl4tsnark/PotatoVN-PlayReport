using Microsoft.UI.Text;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using PotatoVN.PlayReport.Models;
using static PotatoVN.PlayReport.UI.Native.NativeTheme;
using static PotatoVN.PlayReport.UI.Native.NativeUiFactory;

namespace PotatoVN.PlayReport.UI.Native;

internal static class NativeWeekView
{
    public static UIElement Build(PeriodViewPayloadDto payload, bool expanded, Action onToggleExpand, Action<string> openGame, bool forExport = false)
    {
        var rhythm = BuildRhythmCard(payload, forExport);
        var ranking = NativeHonorHall.BuildHonorHallCard(payload, "本周游玩排行",
            $"本周共 {payload.Games.Count} 部", "01 本周最常玩", "占本周", expanded, onToggleExpand, openGame, forExport, weekly: true);
        return Stack(14, rhythm, ranking, NativeHonorHall.BuildPeriodPortraitCard(payload, "本周"));
    }

    private static Border BuildRhythmCard(PeriodViewPayloadDto payload, bool forExport)
    {
        var peak = payload.Days.Where(day => !day.IsFuture && day.TotalMinutes > 0).MaxBy(day => day.TotalMinutes);
        int peakMinutes = peak?.TotalMinutes ?? 0;
        int weekdays = payload.Days.Where(day => !day.IsFuture && day.WeekdayIndex < 5).Sum(day => day.TotalMinutes);
        int weekend = payload.Days.Where(day => !day.IsFuture && day.WeekdayIndex >= 5).Sum(day => day.TotalMinutes);
        int total = weekdays + weekend;
        string split = weekdays > 0 && weekend > 0 ? $"平日 {FormatCompactAxis(weekdays)} · 周末 {FormatCompactAxis(weekend)}"
            : weekend > 0 ? $"集中于周末 ({FormatCompactAxis(weekend)})"
            : weekdays > 0 ? $"集中于工作日 ({FormatCompactAxis(weekdays)})"
            : "暂无时段分布";
        string rangeBadge = payload.Days.Count >= 2 && FormatMonthDay(payload.Days[0].Date) is { Length: > 0 } start &&
            FormatMonthDay(payload.Days[^1].Date) is { Length: > 0 } end
            ? $"{start} – {end} · 自然周"
            : "自然周 · 7 天";

        var peakCard = PulseCard("单日最高投入",
            peak is null ? "暂无峰值" : $"{peak.Label} · {FormatInlineDuration(peak.TotalMinutes)}",
            peak is null || total <= 0 ? null : Line($"{FormatMonthDay(peak.Date)} · 占本周 {FormatPercent((double)peak.TotalMinutes / total)}", 11.5, Muted));

        var splitBar = new Grid
        {
            Height = 5, ColumnSpacing = weekdays > 0 && weekend > 0 ? 2 : 0,
            CornerRadius = new CornerRadius(2.5), Margin = new Thickness(0, 2, 0, 0)
        };
        if (total > 0)
        {
            if (weekdays > 0)
            {
                splitBar.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(weekdays, GridUnitType.Star) });
                var seg = new Border { Background = AccentBrushWithOpacity(1) };
                ToolTipService.SetToolTip(seg, $"工作日：{FormatInlineDuration(weekdays)}（{FormatPercent((double)weekdays / total)}）");
                Place(splitBar, seg, splitBar.ColumnDefinitions.Count - 1);
            }
            if (weekend > 0)
            {
                splitBar.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(weekend, GridUnitType.Star) });
                var seg = new Border { Background = AccentBrushWithOpacity(0.32) };
                ToolTipService.SetToolTip(seg, $"周末：{FormatInlineDuration(weekend)}（{FormatPercent((double)weekend / total)}）");
                Place(splitBar, seg, splitBar.ColumnDefinitions.Count - 1);
            }
        }
        else
        {
            splitBar.Background = GetBrush(null, Surface);
        }
        var splitCard = PulseCard("时段重心分布", split, splitBar);

        var dots = Row(5);
        dots.Margin = new Thickness(0, 2, 0, 0);
        foreach (var day in payload.Days)
        {
            bool active = day.TotalMinutes > 0 && !day.IsFuture;
            var dot = new Border
            {
                Width = 18, Height = 6, CornerRadius = new CornerRadius(3),
                Background = active ? AccentBrushWithOpacity(day.TotalMinutes == peakMinutes ? 1 : 0.52) : GetBrush(null, Muted),
                Opacity = active ? 1 : day.IsFuture ? 0.14 : 0.24
            };
            string tip = day.IsFuture ? $"{day.Label} · 尚未到来"
                : day.TotalMinutes > 0 ? $"{day.Label} · {FormatInlineDuration(day.TotalMinutes)}"
                : $"{day.Label} · 未游玩";
            ToolTipService.SetToolTip(dot, tip);
            dots.Children.Add(dot);
        }
        var streakCard = PulseCard("活跃打卡节奏", $"{payload.Kpi.ActiveDays} / {payload.Kpi.ElapsedCalendarDays} 天已打卡", dots);

        var pulseStack = new Grid { RowSpacing = 8, Height = NativeCharts.MonthStageHeight };
        for (int row = 0; row < 3; row++) pulseStack.RowDefinitions.Add(new RowDefinition { Height = new GridLength(1, GridUnitType.Star) });
        Place(pulseStack, peakCard, 0, 0);
        Place(pulseStack, splitCard, 0, 1);
        Place(pulseStack, streakCard, 0, 2);

        var chart = NativeCharts.DailyChart(payload.Days, false);
        var body = Split(chart, pulseStack, 1.65, 1, 760);
        body.ColumnSpacing = 16;
        body.SizeChanged += (_, args) => pulseStack.Height = args.NewSize.Width < 760 ? double.NaN : NativeCharts.MonthStageHeight;

        return Card(Stack(13,
            CardHeader("本周每日节奏", forExport ? "周一至周日每日投入走势" : "周一至周日每日投入走势，悬停柱体查看当日作品明细", rangeBadge),
            body));
    }

    private static Border PulseCard(string title, string value, UIElement? extra = null)
    {
        var main = Line(value, 14, Primary, true);
        var content = Stack(3, Line(title, 11.5, Secondary), main);
        if (extra is not null) content.Children.Add(extra);
        content.VerticalAlignment = VerticalAlignment.Center;
        var card = Card(content, true);
        card.Padding = new Thickness(12, 7, 12, 7);
        card.VerticalAlignment = VerticalAlignment.Stretch;
        ToolTipService.SetToolTip(card, value);
        return card;
    }

    private static string FormatMonthDay(string date) => date.Length >= 10 ? date[5..10].Replace('-', '.') : string.Empty;
}
