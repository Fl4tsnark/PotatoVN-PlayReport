using Microsoft.UI.Text;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Controls.Primitives;
using Microsoft.UI.Xaml.Media;
using PotatoVN.PlayReport.Models;
using static PotatoVN.PlayReport.UI.Native.NativeTheme;
using static PotatoVN.PlayReport.UI.Native.NativeUiFactory;

namespace PotatoVN.PlayReport.UI.Native;

internal static class NativePeriodPickerFlyout
{
    private static readonly string[] WeekdayShort = ["一", "二", "三", "四", "五", "六", "日"];

    public static void Show(
        FrameworkElement target,
        string mode,
        DateOnly selectedDate,
        DateOnly today,
        int minYear,
        IReadOnlyList<RawGameSnapshot> snapshots,
        Action<string, string> onSelect)
    {
        var activeDays = new HashSet<DateOnly>();
        var activeMonths = new HashSet<(int Year, int Month)>();
        var activeYears = new HashSet<int>();
        foreach (var game in snapshots)
        {
            foreach (var (date, minutes) in game.DailyMinutes)
            {
                if (minutes <= 0 || date > today) continue;
                activeDays.Add(date);
                activeMonths.Add((date.Year, date.Month));
                activeYears.Add(date.Year);
            }
        }

        DateOnly selectedMonday = StartOfWeek(selectedDate);
        int level = mode switch { "year" => 2, "month" => 1, _ => 0 };
        int viewYear = selectedDate.Year;
        int viewMonth = selectedDate.Month;
        int decadeStart = (viewYear / 10) * 10;

        var titleText = Line(string.Empty, 13.5, Primary, true);
        var titleButton = StyleSubtleButton(new Button
        {
            Content = titleText,
            Padding = new Thickness(6, 4, 6, 4),
            VerticalAlignment = VerticalAlignment.Center
        }, cornerRadius: 5);
        static Button NavArrow(string glyph) => StyleSubtleButton(new Button
        {
            Content = new FontIcon { Glyph = glyph, FontSize = 11.5 },
            Width = 28, Height = 28,
            Padding = new Thickness(0),
            VerticalAlignment = VerticalAlignment.Center
        }, cornerRadius: 5);
        var prevBtn = NavArrow("\uE76B");
        var nextBtn = NavArrow("\uE76C");
        var header = Pair(titleButton, Row(2, prevBtn, nextBtn), 1, 0, 6);
        header.Margin = new Thickness(0, 0, 0, 8);

        var bodyHost = new Grid();
        var root = Stack(0, header, bodyHost);
        root.Width = 280;
        root.RequestedTheme = CurrentTheme;

        var flyout = CreateAcrylicFlyout(root, FlyoutPlacementMode.Bottom, new Thickness(12));

        void SelectAndClose(string targetMode, string anchor)
        {
            flyout.Hide();
            onSelect(targetMode, anchor);
        }

        void Render()
        {
            bodyHost.Children.Clear();
            if (level == 0)
            {
                titleText.Text = $"{viewYear} 年 {viewMonth} 月";
                titleButton.IsHitTestVisible = true;
                prevBtn.IsEnabled = viewYear > minYear || viewMonth > 1;
                nextBtn.IsEnabled = viewYear < today.Year || (viewYear == today.Year && viewMonth < today.Month);
                bodyHost.Children.Add(BuildWeekCalendar(viewYear, viewMonth, selectedMonday, today, activeDays,
                    monday => SelectAndClose("week", monday.ToString("yyyy-MM-dd"))));
            }
            else if (level == 1)
            {
                titleText.Text = $"{viewYear} 年";
                titleButton.IsHitTestVisible = true;
                prevBtn.IsEnabled = viewYear > minYear;
                nextBtn.IsEnabled = viewYear < today.Year;
                int? highlightMonth = mode == "month" && viewYear == selectedDate.Year ? selectedDate.Month
                    : mode == "week" && viewYear == selectedMonday.Year ? selectedMonday.Month
                    : null;
                bodyHost.Children.Add(BuildMonthGrid(viewYear, highlightMonth, today, activeMonths, month =>
                {
                    if (mode == "month")
                    {
                        SelectAndClose("month", $"{viewYear:D4}-{month:D2}");
                    }
                    else
                    {
                        viewMonth = month;
                        level = 0;
                        Render();
                    }
                }));
            }
            else
            {
                int decadeEnd = decadeStart + 9;
                titleText.Text = $"{decadeStart} – {decadeEnd}";
                titleButton.IsHitTestVisible = false;
                prevBtn.IsEnabled = decadeStart > (minYear / 10) * 10;
                nextBtn.IsEnabled = decadeStart + 10 <= today.Year;
                int highlightYear = mode == "year" ? selectedDate.Year : viewYear;
                bodyHost.Children.Add(BuildDecadeGrid(decadeStart, highlightYear, minYear, today, activeYears, year =>
                {
                    if (mode == "year")
                    {
                        SelectAndClose("year", year.ToString());
                    }
                    else
                    {
                        viewYear = year;
                        if (viewYear == today.Year && viewMonth > today.Month) viewMonth = today.Month;
                        level = 1;
                        Render();
                    }
                }));
            }
        }

        titleButton.Click += (_, _) =>
        {
            if (level == 0)
            {
                level = 1;
                Render();
            }
            else if (level == 1)
            {
                decadeStart = (viewYear / 10) * 10;
                level = 2;
                Render();
            }
        };
        prevBtn.Click += (_, _) =>
        {
            if (level == 0)
            {
                if (viewMonth == 1) { viewYear--; viewMonth = 12; }
                else viewMonth--;
            }
            else if (level == 1)
            {
                viewYear--;
            }
            else
            {
                decadeStart -= 10;
            }
            Render();
        };
        nextBtn.Click += (_, _) =>
        {
            if (level == 0)
            {
                if (viewMonth == 12) { viewYear++; viewMonth = 1; }
                else viewMonth++;
            }
            else if (level == 1)
            {
                viewYear++;
            }
            else
            {
                decadeStart += 10;
            }
            Render();
        };

        Render();
        flyout.ShowAt(target);
    }

    private static StackPanel BuildWeekCalendar(
        int viewYear, int viewMonth, DateOnly selectedMonday, DateOnly today,
        HashSet<DateOnly> activeDays, Action<DateOnly> onPickWeek)
    {
        var panel = Stack(2);
        var weekdays = Columns(0, 1, 1, 1, 1, 1, 1, 1);
        weekdays.Margin = new Thickness(0, 0, 0, 2);
        for (int index = 0; index < 7; index++)
        {
            var label = Line(WeekdayShort[index], 11, Muted);
            label.TextAlignment = TextAlignment.Center;
            label.Margin = new Thickness(0, 2, 0, 4);
            Place(weekdays, label, index);
        }
        panel.Children.Add(weekdays);

        DateOnly cursor = StartOfWeek(new DateOnly(viewYear, viewMonth, 1));
        for (int row = 0; row < 6; row++)
        {
            DateOnly rowMonday = cursor;
            bool rowFuture = rowMonday > today;
            bool isSelected = rowMonday == selectedMonday;
            var rowGrid = Columns(0, 1, 1, 1, 1, 1, 1, 1);
            for (int col = 0; col < 7; col++)
            {
                DateOnly day = rowMonday.AddDays(col);
                bool isToday = day == today;
                bool isFuture = day > today;
                bool inMonth = day.Month == viewMonth;
                string brushKey = isToday ? Accent : isFuture || !inMonth ? Muted : Primary;
                var num = Line(day.Day.ToString(), 12.5, brushKey, isToday);
                num.TextAlignment = TextAlignment.Center;
                if (isFuture) num.Opacity = 0.35;
                var cell = Stack(2, num, ActivityDot(activeDays.Contains(day) && !isFuture));
                cell.Height = 34;
                cell.HorizontalAlignment = HorizontalAlignment.Center;
                cell.VerticalAlignment = VerticalAlignment.Center;
                Place(rowGrid, cell, col);
            }
            var rowBorder = InteractiveTile(rowGrid, isSelected, rowFuture, () => onPickWeek(rowMonday));
            panel.Children.Add(rowBorder);
            cursor = cursor.AddDays(7);
        }
        return panel;
    }

    private static Grid BuildMonthGrid(
        int viewYear, int? selectedMonth, DateOnly today,
        HashSet<(int Year, int Month)> activeMonths, Action<int> onPickMonth)
    {
        var grid = Columns(4, 1, 1, 1, 1);
        grid.RowSpacing = 4;
        for (int row = 0; row < 3; row++) grid.RowDefinitions.Add(new RowDefinition { Height = new GridLength(56) });
        for (int month = 1; month <= 12; month++)
        {
            int captured = month;
            bool isFuture = viewYear > today.Year || (viewYear == today.Year && month > today.Month);
            bool isCurrent = viewYear == today.Year && month == today.Month;
            bool isSelected = selectedMonth == month;
            var label = Line($"{month} 月", 13, isCurrent ? Accent : isFuture ? Muted : Primary, isCurrent || isSelected);
            label.TextAlignment = TextAlignment.Center;
            if (isFuture) label.Opacity = 0.35;
            var cell = Stack(3, label, ActivityDot(activeMonths.Contains((viewYear, month)) && !isFuture));
            cell.HorizontalAlignment = HorizontalAlignment.Center;
            cell.VerticalAlignment = VerticalAlignment.Center;
            var tile = InteractiveTile(cell, isSelected, isFuture, () => onPickMonth(captured));
            tile.VerticalAlignment = VerticalAlignment.Stretch;
            Place(grid, tile, (month - 1) % 4, (month - 1) / 4);
        }
        return grid;
    }

    private static Grid BuildDecadeGrid(
        int decadeStart, int selectedYear, int minYear, DateOnly today,
        HashSet<int> activeYears, Action<int> onPickYear)
    {
        var grid = Columns(4, 1, 1, 1, 1);
        grid.RowSpacing = 4;
        for (int row = 0; row < 3; row++) grid.RowDefinitions.Add(new RowDefinition { Height = new GridLength(56) });
        int firstYear = decadeStart - 1;
        for (int index = 0; index < 12; index++)
        {
            int year = firstYear + index;
            bool outOfDecade = year < decadeStart || year > decadeStart + 9;
            bool disabled = year > today.Year || year < minYear;
            bool isCurrent = year == today.Year;
            bool isSelected = year == selectedYear;
            string brushKey = isCurrent ? Accent : disabled || outOfDecade ? Muted : Primary;
            var label = Line(year.ToString(), 13, brushKey, isCurrent || isSelected);
            label.TextAlignment = TextAlignment.Center;
            if (disabled) label.Opacity = 0.35;
            var cell = Stack(3, label, ActivityDot(activeYears.Contains(year) && !disabled));
            cell.HorizontalAlignment = HorizontalAlignment.Center;
            cell.VerticalAlignment = VerticalAlignment.Center;
            var tile = InteractiveTile(cell, isSelected, disabled, () => onPickYear(year));
            tile.VerticalAlignment = VerticalAlignment.Stretch;
            Place(grid, tile, index % 4, index / 4);
        }
        return grid;
    }

    private static Border InteractiveTile(UIElement content, bool isSelected, bool disabled, Action onClick)
    {
        Brush idleBg = isSelected ? AccentBrushWithOpacity(0.14) : new SolidColorBrush(Microsoft.UI.Colors.Transparent);
        Brush idleBorder = isSelected ? AccentBrushWithOpacity(0.32) : new SolidColorBrush(Microsoft.UI.Colors.Transparent);
        var border = new Border
        {
            CornerRadius = new CornerRadius(6),
            BorderThickness = new Thickness(1),
            Background = idleBg,
            BorderBrush = idleBorder,
            Child = content
        };
        if (!disabled)
        {
            border.PointerEntered += (_, _) =>
                border.Background = isSelected ? AccentBrushWithOpacity(0.2) : GetBrush(null, "SubtleFillColorSecondaryBrush");
            border.PointerExited += (_, _) => border.Background = idleBg;
            border.Tapped += (_, args) =>
            {
                args.Handled = true;
                onClick();
            };
        }
        return border;
    }

    private static Border ActivityDot(bool active) => new()
    {
        Width = 4, Height = 4,
        CornerRadius = new CornerRadius(2),
        Background = AccentBrushWithOpacity(0.85),
        Opacity = active ? 1 : 0,
        HorizontalAlignment = HorizontalAlignment.Center
    };

    private static DateOnly StartOfWeek(DateOnly date) => date.AddDays(-(((int)date.DayOfWeek + 6) % 7));
}
