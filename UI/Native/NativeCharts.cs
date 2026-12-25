using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using PotatoVN.PlayReport.Models;
using static PotatoVN.PlayReport.UI.Native.NativeTheme;
using static PotatoVN.PlayReport.UI.Native.NativeUiFactory;

namespace PotatoVN.PlayReport.UI.Native;

internal sealed record NativeBarColumn(string Label, int TotalMinutes, bool IsPeak, string TooltipText,
    string? DrillMode = null, string? DrillAnchor = null, bool IsFuture = false, string? SubLabel = null);

internal static class NativeCharts
{
    public const double MonthStageHeight = 224;
    public const double MilestoneChartPlotHeight = 136;
    public static readonly string[] Weekdays = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];

    private static int ComputeNiceMaxMinutes(int rawMax)
    {
        if (rawMax <= 60) return 60;
        int step = rawMax switch { >= 6000 => 600, >= 1800 => 240, _ => 120 };
        return (int)Math.Min(int.MaxValue, Math.Ceiling(rawMax / (double)step) * step);
    }

    public static Grid BuildBarChart(IReadOnlyList<NativeBarColumn> columns, double plotHeight = 168,
        Action<string, string>? drillDown = null, bool showYAxisGuides = true, bool compactLabels = false, double maxBarWidth = 34)
    {
        int rawMax = columns.Where(column => !column.IsFuture).Select(column => column.TotalMinutes).DefaultIfEmpty().Max();
        int maximum = showYAxisGuides ? ComputeNiceMaxMinutes(rawMax) : Math.Max(1, rawMax);
        int count = Math.Max(1, columns.Count);
        var chart = Columns(0, 0, 1);
        var plot = Columns(0, Enumerable.Repeat(1d, count).ToArray());
        plot.Height = plotHeight + 24;
        var labels = Columns(0, Enumerable.Repeat(1d, count).ToArray());
        chart.RowDefinitions.Add(new RowDefinition { Height = new GridLength(plot.Height) });
        chart.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
        chart.RowSpacing = 5;
        if (showYAxisGuides)
        {
            foreach (double fraction in new[] { 1d, 0.5, 0d })
            {
                int minutes = (int)(maximum * fraction);
                string tickLabel = fraction == 0d ? "0h" : minutes < 60 ? $"{minutes}m" : $"{minutes / 60}h";
                var tick = Line(tickLabel, 10.5, Muted);
                tick.VerticalAlignment = VerticalAlignment.Bottom;
                tick.HorizontalAlignment = HorizontalAlignment.Right;
                tick.Margin = new Thickness(0, 0, 7, fraction == 0d ? -2 : plotHeight * fraction - 7);
                Place(chart, tick, 0);
                var guide = new Border
                {
                    Height = 1, Background = GetBrush(null, Stroke), Opacity = fraction == 0d ? 1 : 0.65,
                    VerticalAlignment = VerticalAlignment.Bottom, Margin = new Thickness(0, 0, 0, plotHeight * fraction),
                    IsHitTestVisible = false
                };
                Grid.SetColumnSpan(guide, count);
                plot.Children.Add(guide);
            }
        }
        else
        {
            var baseline = new Border
            {
                Height = 1, Background = GetBrush(null, Stroke), Opacity = 0.65,
                VerticalAlignment = VerticalAlignment.Bottom, IsHitTestVisible = false
            };
            Grid.SetColumnSpan(baseline, count);
            plot.Children.Add(baseline);
        }
        bool dense = compactLabels || count > 16;
        bool peakLabelShown = false;
        for (int index = 0; index < columns.Count; index++)
        {
            var column = columns[index];
            var hover = new Border { Background = GetBrush(null, "SubtleFillColorSecondaryBrush"), Opacity = 0, CornerRadius = new CornerRadius(4) };
            var cell = new Grid { Background = new SolidColorBrush(Microsoft.UI.Colors.Transparent), Children = { hover } };
            var bar = new Border
            {
                MaxWidth = maxBarWidth, Margin = new Thickness(dense ? 2 : 4, 0, dense ? 2 : 4, 0),
                VerticalAlignment = VerticalAlignment.Bottom
            };
            if (column.TotalMinutes > 0 && !column.IsFuture)
            {
                bar.Height = Math.Max(4, plotHeight * column.TotalMinutes / maximum);
                bar.Background = AccentBrushWithOpacity(1);
                bar.Opacity = column.IsPeak ? 1 : 0.48;
                bar.CornerRadius = dense ? new CornerRadius(3, 3, 1, 1) : new CornerRadius(6, 6, 2, 2);
                if (!dense || column.IsPeak && !peakLabelShown)
                {
                    peakLabelShown |= column.IsPeak;
                    var label = new Viewbox
                    {
                        Height = 16, MaxWidth = 48, VerticalAlignment = VerticalAlignment.Bottom,
                        Margin = new Thickness(dense ? -9 : 0, 0, dense ? -9 : 0, bar.Height + 3),
                        Child = Line(FormatCompactAxis(column.TotalMinutes), 11, column.IsPeak ? Accent : Secondary, column.IsPeak),
                        IsHitTestVisible = false
                    };
                    cell.Children.Add(label);
                }
            }
            else if (column.IsFuture)
            {
                bar.Height = 3;
                bar.Background = GetBrush(null, Muted);
                bar.Opacity = 0.14;
                bar.CornerRadius = new CornerRadius(1.5);
            }
            else
            {
                bar.Height = 4;
                bar.Background = GetBrush(null, Muted);
                bar.Opacity = 0.28;
                bar.CornerRadius = new CornerRadius(2);
                if (!dense)
                {
                    var dash = Line("—", 10.5, Muted);
                    dash.Opacity = 0.6;
                    dash.HorizontalAlignment = HorizontalAlignment.Center;
                    dash.VerticalAlignment = VerticalAlignment.Bottom;
                    dash.Margin = new Thickness(0, 0, 0, 7);
                    dash.IsHitTestVisible = false;
                    cell.Children.Add(dash);
                }
            }
            cell.Children.Add(bar);
            cell.PointerEntered += (_, _) => hover.Opacity = 0.8;
            cell.PointerExited += (_, _) => hover.Opacity = 0;
            ToolTipService.SetToolTip(cell, column.TooltipText);
            if (!column.IsFuture && drillDown is not null && column.DrillMode is { } mode &&
                column.DrillAnchor is { Length: > 0 } anchor && (column.TotalMinutes > 0 || mode == "week"))
            {
                cell.Tapped += (_, args) =>
                {
                    args.Handled = true;
                    drillDown(mode, anchor);
                };
            }
            Place(plot, cell, index);
            var axis = Line(column.Label, dense ? 10 : 11, column.IsPeak && !dense ? Primary : Secondary, column.IsPeak && !dense);
            axis.TextAlignment = TextAlignment.Center;
            if (!string.IsNullOrWhiteSpace(column.SubLabel))
            {
                var sub = Line(column.SubLabel, 9.5, Muted);
                sub.TextAlignment = TextAlignment.Center;
                Place(labels, Stack(1, axis, sub), index);
            }
            else
            {
                Place(labels, axis, index);
            }
        }
        Place(chart, plot, 1);
        Place(chart, labels, 1, 1);
        return chart;
    }

    public static Grid BuildMiniBarChart(IReadOnlyList<NativeBarColumn> columns, double plotHeight = 96, Action<string, string>? drillDown = null) =>
        BuildBarChart(columns, plotHeight, drillDown, showYAxisGuides: false, maxBarWidth: 24);

    public static Grid WeekdayChart(PeriodViewPayloadDto payload)
    {
        bool lifetime = payload.Mode == "overview";
        return BuildMiniBarChart(payload.Weekdays.Select(day => new NativeBarColumn(
            lifetime ? day.Label : day.Label.Replace("周", ""), day.Minutes, day.IsPeak,
            $"{day.Label}{(lifetime ? "历史" : "")}累计 · {FormatInlineDuration(day.Minutes)} ({day.Sublabel})")).ToArray(), lifetime ? 136 : 96);
    }

    public static Grid DailyChart(IReadOnlyList<DayBucketDto> days, bool monthly)
    {
        int peak = days.Where(day => !day.IsFuture).Select(day => day.TotalMinutes).DefaultIfEmpty().Max();
        var columns = days.Select(day => new NativeBarColumn(
            monthly ? day.DayOfMonth.ToString() : day.Label,
            day.TotalMinutes,
            day.TotalMinutes > 0 && day.TotalMinutes == peak,
            DayTooltip(day),
            IsFuture: day.IsFuture,
            SubLabel: !monthly && day.Date.Length >= 10 ? day.Date[5..10].Replace('-', '.') : null)).ToArray();
        if (!monthly)
        {
            var weeklyChart = BuildBarChart(columns, plotHeight: 166, maxBarWidth: 44);
            weeklyChart.Height = MonthStageHeight;
            weeklyChart.VerticalAlignment = VerticalAlignment.Stretch;
            return weeklyChart;
        }
        var chart = BuildBarChart(columns, 178, compactLabels: true, maxBarWidth: 22);
        chart.Height = MonthStageHeight;
        chart.VerticalAlignment = VerticalAlignment.Stretch;
        return chart;
    }

    private static string DayTooltip(DayBucketDto day)
    {
        string duration = day.IsFuture ? "尚未到来" : day.TotalMinutes > 0 ? FormatInlineDuration(day.TotalMinutes) : "未游玩";
        string header = $"{day.Date.Replace('-', '.')} {Weekdays[day.WeekdayIndex]} · {duration}";
        return string.Join("\n", day.Breakdown.Select(slice => $"《{slice.Title}》 {FormatInlineDuration(slice.Minutes)}").Prepend(header));
    }

    private static Border HeatTile(DayBucketDto day, bool annual)
    {
        var tile = new Border
        {
            CornerRadius = new CornerRadius(annual ? 3 : 6),
            Background = day.IsFuture ? new SolidColorBrush(Microsoft.UI.Colors.Transparent) : HeatBrush(day.Level),
            BorderThickness = new Thickness(day.IsToday ? 1.5 : 1),
            BorderBrush = GetBrush(null, day.IsToday ? "AccentFillColorDefaultBrush" : Stroke),
            Opacity = day.IsFuture ? 0.55 : 1
        };
        ToolTipService.SetToolTip(tile, DayTooltip(day));
        return tile;
    }

    public static Grid BuildMonthCalendarHeatmap(IReadOnlyList<DayBucketDto> days)
    {
        var grid = Columns(5, 1, 1, 1, 1, 1, 1, 1);
        grid.Height = MonthStageHeight;
        grid.RowSpacing = 5;
        grid.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
        for (int index = 0; index < 7; index++)
        {
            var label = Line(Weekdays[index]);
            label.TextAlignment = TextAlignment.Center;
            Place(grid, label, index);
        }
        for (int index = 0; index < days.Count; index++)
        {
            var day = days[index];
            int row = 1 + (days[0].WeekdayIndex + index) / 7;
            if (row == grid.RowDefinitions.Count) grid.RowDefinitions.Add(new RowDefinition { Height = new GridLength(1, GridUnitType.Star) });
            var tile = HeatTile(day, false);
            tile.VerticalAlignment = VerticalAlignment.Stretch;
            var number = Line(day.DayOfMonth.ToString(), 12, Primary, day.IsToday);
            number.VerticalAlignment = VerticalAlignment.Center;
            number.HorizontalAlignment = HorizontalAlignment.Left;
            var labels = new Grid { VerticalAlignment = VerticalAlignment.Center, Children = { number } };
            if (day.TotalMinutes > 0 && !day.IsFuture)
            {
                var duration = Line(FormatCompactAxis(day.TotalMinutes), 11.5, Primary, true);
                duration.VerticalAlignment = VerticalAlignment.Center;
                duration.HorizontalAlignment = HorizontalAlignment.Right;
                if (day.Level >= 3)
                {
                    var color = AccentColor();
                    number.Foreground = duration.Foreground = new SolidColorBrush(
                        0.299 * color.R + 0.587 * color.G + 0.114 * color.B > 145 ? Microsoft.UI.Colors.Black : Microsoft.UI.Colors.White);
                }
                labels.Children.Add(duration);
            }
            tile.Padding = new Thickness(9, 0, 9, 0);
            tile.Child = labels;
            Place(grid, tile, day.WeekdayIndex, row);
        }
        return grid;
    }

    public static ScrollViewer BuildAnnualHeatmap(IReadOnlyList<DayBucketDto> days)
    {
        const int step = 16, margin = 32, top = 23;
        int offset = days.FirstOrDefault()?.WeekdayIndex ?? 0;
        int weeks = (days.Count + offset + 6) / 7;
        var canvas = new Canvas { Width = margin + step * weeks, Height = top + 7 * step + 10 };
        void Add(UIElement element, double left, double vertical)
        {
            Canvas.SetLeft(element, left);
            Canvas.SetTop(element, vertical);
            canvas.Children.Add(element);
        }
        for (int row = 0; row < 7; row += 2) Add(Line(Weekdays[row], 10.5), 0, top + row * step - 1);
        for (int index = 0; index < days.Count; index++)
        {
            var day = days[index];
            int left = margin + ((index + offset) / 7) * step;
            if (day.DayOfMonth == 1 && DateOnly.TryParse(day.Date, out var date)) Add(Line($"{date.Month}月", 11), left, 0);
            var tile = HeatTile(day, true);
            tile.Width = tile.Height = 13;
            Add(tile, left, top + day.WeekdayIndex * step);
        }
        return new ScrollViewer
        {
            Background = null, Content = canvas, HorizontalContentAlignment = HorizontalAlignment.Center,
            HorizontalScrollMode = ScrollMode.Enabled, VerticalScrollMode = ScrollMode.Disabled,
            HorizontalScrollBarVisibility = ScrollBarVisibility.Auto, VerticalScrollBarVisibility = ScrollBarVisibility.Disabled
        };
    }
}
