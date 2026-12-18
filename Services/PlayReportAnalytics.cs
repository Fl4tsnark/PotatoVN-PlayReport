using System.Globalization;
using PotatoVN.PlayReport.Models;

namespace PotatoVN.PlayReport.Services;

public static class PlayReportAnalytics
{
    private static readonly string[] WeekdayLabels =
    {
        "周一", "周二", "周三", "周四", "周五", "周六", "周日"
    };

    private static readonly HashSet<string> BoilerplateTags = new(StringComparer.OrdinalIgnoreCase)
    {
        "galgame", "gal", "galgames", "pc", "adv", "avg", "游戏", "汉化", "官方中文",
        "中文", "简体中文", "繁体中文", "windows", "steam", "视觉小说", "文字冒险",
        "visual novel", "vn", "生肉", "日文", "日语", "无修正", "全年龄", "r18", "18禁", "18+"
    };

    private static readonly string[] StudioSplitDelimiters =
    {
        " / ", "／", "、", "，", ",", ";", "；"
    };

    public static FullReportDatasetDto BuildDataset(
        IReadOnlyList<RawGameSnapshot> games,
        DateOnly today,
        string theme,
        Func<Guid, bool, string?> coverUrlBuilder,
        Func<Guid, bool, string?> headerUrlBuilder)
    {
        bool anyPersonalRate = games.Any(g => g.MyRate > 0);
        var years = new SortedSet<int> { today.Year };
        DateOnly? earliest = null;
        DateOnly? latest = null;
        int allTimeLoggedMinutes = 0;
        int playedGamesCount = 0;
        int completedCount = 0;

        var catalog = new List<GameCatalogItemDto>(games.Count);

        foreach (var g in games)
        {
            if (g.PlayTypeCode == 2) completedCount++;
            if (g.AddTime.HasValue) years.Add(g.AddTime.Value.Year);

            DateOnly? firstPlay = null;
            DateOnly? lastPlay = null;
            int loggedSum = 0;
            var dailyStrMap = new Dictionary<string, int>(g.DailyMinutes.Count);

            foreach (var kv in g.DailyMinutes.OrderBy(k => k.Key))
            {
                if (kv.Value <= 0) continue;
                loggedSum += kv.Value;
                years.Add(kv.Key.Year);
                if (!earliest.HasValue || kv.Key < earliest.Value) earliest = kv.Key;
                if (!latest.HasValue || kv.Key > latest.Value) latest = kv.Key;
                if (!firstPlay.HasValue || kv.Key < firstPlay.Value) firstPlay = kv.Key;
                if (!lastPlay.HasValue || kv.Key > lastPlay.Value) lastPlay = kv.Key;
                dailyStrMap[kv.Key.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture)] = kv.Value;
            }

            if (loggedSum > 0 || g.TotalPlayTimeMinutes > 0) playedGamesCount++;
            allTimeLoggedMinutes += Math.Max(loggedSum, g.TotalPlayTimeMinutes);

            string subtitle = BuildSubtitle(g.Name, g.OriginalName, g.ChineseName);
            var studios = SplitStudios(g.Developer);

            catalog.Add(new GameCatalogItemDto
            {
                Id = g.Uuid.ToString("N"),
                Title = g.Name,
                Subtitle = subtitle,
                Developer = string.IsNullOrWhiteSpace(g.Developer) ? "未知会社" : g.Developer,
                Developers = studios,
                CoverUrl = coverUrlBuilder(g.Uuid, !string.IsNullOrWhiteSpace(g.CoverImagePath)),
                HeaderUrl = headerUrlBuilder(g.Uuid, !string.IsNullOrWhiteSpace(g.HeaderImagePath)),
                PlayStatus = MapStatusCode(g.PlayTypeCode),
                PlayStatusLabel = MapStatusLabel(g.PlayTypeCode),
                MyRate = g.MyRate,
                PublicRating = Math.Round(g.PublicRating, 1),
                AddDate = g.AddTime?.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
                ReleaseYear = g.ReleaseDate?.Year,
                FirstPlayDate = firstPlay?.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
                LastPlayDate = lastPlay?.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
                TotalMinutes = Math.Max(loggedSum, g.TotalPlayTimeMinutes),
                PlayCount = g.PlayCount,
                Tags = g.Tags,
                Daily = dailyStrMap
            });
        }

        DateOnly currentWeekMonday = GetMonday(today);

        return new FullReportDatasetDto
        {
            GeneratedAt = DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss", CultureInfo.InvariantCulture),
            Today = today.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
            Theme = theme,
            LibrarySummary = new LibrarySummaryDto
            {
                TotalGames = games.Count,
                PlayedGames = playedGamesCount,
                CompletedGames = completedCount,
                TotalMinutesAllTime = allTimeLoggedMinutes,
                HasPersonalRatings = anyPersonalRate,
                EarliestPlayDate = earliest?.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
                LatestPlayDate = latest?.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture)
            },
            DefaultAnchors = new DefaultAnchorsDto
            {
                WeekStart = currentWeekMonday.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
                Month = $"{today.Year:D4}-{today.Month:D2}",
                Year = today.Year
            },
            AvailableYears = years.OrderByDescending(y => y).ToList(),
            Games = catalog
        };
    }

    public static PeriodViewPayloadDto BuildPeriodPayload(
        IReadOnlyList<RawGameSnapshot> games,
        string rawMode,
        string? rawAnchor,
        DateOnly today,
        Func<Guid, bool, string?> coverUrlBuilder,
        Func<Guid, bool, string?> headerUrlBuilder)
    {
        string mode = NormalizeMode(rawMode);

        return mode switch
        {
            "month" => BuildMonthView(games, rawAnchor, today, coverUrlBuilder, headerUrlBuilder),
            "year" => BuildYearView(games, rawAnchor, today, coverUrlBuilder, headerUrlBuilder),
            _ => BuildWeekView(games, rawAnchor, today, coverUrlBuilder, headerUrlBuilder)
        };
    }

    private static PeriodViewPayloadDto BuildWeekView(
        IReadOnlyList<RawGameSnapshot> games,
        string? rawAnchor,
        DateOnly today,
        Func<Guid, bool, string?> coverUrlBuilder,
        Func<Guid, bool, string?> headerUrlBuilder)
    {
        DateOnly currentMonday = GetMonday(today);
        DateOnly monday = currentMonday;
        if (!string.IsNullOrWhiteSpace(rawAnchor) &&
            DateOnly.TryParseExact(rawAnchor.Trim(), "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var parsedDate))
        {
            monday = GetMonday(parsedDate);
        }

        DateOnly sunday = monday.AddDays(6);
        DateOnly prevMonday = monday.AddDays(-7);
        DateOnly prevSunday = monday.AddDays(-1);
        DateOnly nextMonday = monday.AddDays(7);
        bool isCurrent = monday == currentMonday;

        var core = AggregateRange(games, monday, sunday, prevMonday, prevSunday, today, coverUrlBuilder, headerUrlBuilder);

        string title = $"{monday.Month}月{monday.Day}日 – {sunday.Month}月{sunday.Day}日";
        int isoWeek = ISOWeek.GetWeekOfYear(monday.ToDateTime(TimeOnly.MinValue));
        string subtitle = $"{monday.Year} 年第 {isoWeek} 周 · 周一至周日" + (isCurrent ? " · 本周进行中" : "");

        var peakDay = core.Days.OrderByDescending(d => d.TotalMinutes).FirstOrDefault();
        string headline = BuildWeekHeadline(core, peakDay, isCurrent);
        string rhythm = BuildWeekRhythmComment(core, peakDay);

        return new PeriodViewPayloadDto
        {
            Mode = "week",
            Anchor = monday.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
            PeriodTitle = title,
            PeriodSubtitle = subtitle,
            IsCurrentPeriod = isCurrent,
            PrevAnchor = prevMonday.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
            NextAnchor = nextMonday.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
            CanGoNext = nextMonday <= currentMonday,
            HeadlineInsight = headline,
            RhythmComment = rhythm,
            Kpi = core.Kpi,
            HeroGame = core.Games.FirstOrDefault(),
            Games = core.Games,
            Days = core.Days,
            Weekdays = core.Weekdays,
            Appreciation = core.Appreciation,
            Studios = core.Studios.Take(4).ToList(),
            Tags = core.Tags.Take(8).ToList()
        };
    }

    private static PeriodViewPayloadDto BuildMonthView(
        IReadOnlyList<RawGameSnapshot> games,
        string? rawAnchor,
        DateOnly today,
        Func<Guid, bool, string?> coverUrlBuilder,
        Func<Guid, bool, string?> headerUrlBuilder)
    {
        int year = today.Year;
        int month = today.Month;

        if (!string.IsNullOrWhiteSpace(rawAnchor))
        {
            string[] parts = rawAnchor.Trim().Split('-', '/');
            if (parts.Length >= 2 &&
                int.TryParse(parts[0], out int py) &&
                int.TryParse(parts[1], out int pm) &&
                py is >= 2000 and <= 2100 &&
                pm is >= 1 and <= 12)
            {
                year = py;
                month = pm;
            }
        }

        DateOnly start = new(year, month, 1);
        int daysInMonth = DateTime.DaysInMonth(year, month);
        DateOnly end = new(year, month, daysInMonth);

        DateOnly prevMonthStart = start.AddMonths(-1);
        DateOnly prevMonthEnd = new(prevMonthStart.Year, prevMonthStart.Month, DateTime.DaysInMonth(prevMonthStart.Year, prevMonthStart.Month));
        DateOnly nextMonthStart = start.AddMonths(1);
        DateOnly currentMonthStart = new(today.Year, today.Month, 1);
        bool isCurrent = start == currentMonthStart;

        var core = AggregateRange(games, start, end, prevMonthStart, prevMonthEnd, today, coverUrlBuilder, headerUrlBuilder);

        // Intra-month weeks (W1..Wn split by natural Monday-Sunday boundaries inside this month)
        var monthWeeks = BuildIntraMonthWeeks(core.Days, start, end);

        string title = $"{year} 年 {month} 月";
        string subtitle = isCurrent
            ? $"{start:yyyy.MM.dd} — {today:yyyy.MM.dd} · 本月已过 {core.Kpi.ElapsedCalendarDays} / {daysInMonth} 天"
            : $"{start:yyyy.MM.dd} — {end:yyyy.MM.dd} · 全月 {daysInMonth} 天";

        string headline = BuildMonthHeadline(month, core, isCurrent);
        string rhythm = BuildMonthRhythmComment(core, monthWeeks);

        return new PeriodViewPayloadDto
        {
            Mode = "month",
            Anchor = $"{year:D4}-{month:D2}",
            PeriodTitle = title,
            PeriodSubtitle = subtitle,
            IsCurrentPeriod = isCurrent,
            PrevAnchor = $"{prevMonthStart.Year:D4}-{prevMonthStart.Month:D2}",
            NextAnchor = $"{nextMonthStart.Year:D4}-{nextMonthStart.Month:D2}",
            CanGoNext = nextMonthStart <= currentMonthStart,
            HeadlineInsight = headline,
            RhythmComment = rhythm,
            Kpi = core.Kpi,
            HeroGame = core.Games.FirstOrDefault(),
            Games = core.Games,
            Days = core.Days,
            MonthWeeks = monthWeeks,
            Weekdays = core.Weekdays,
            Appreciation = core.Appreciation,
            Studios = core.Studios.Take(5).ToList(),
            Tags = core.Tags.Take(10).ToList()
        };
    }

    private static PeriodViewPayloadDto BuildYearView(
        IReadOnlyList<RawGameSnapshot> games,
        string? rawAnchor,
        DateOnly today,
        Func<Guid, bool, string?> coverUrlBuilder,
        Func<Guid, bool, string?> headerUrlBuilder)
    {
        int year = today.Year;
        if (!string.IsNullOrWhiteSpace(rawAnchor) &&
            int.TryParse(rawAnchor.Trim(), out int py) &&
            py is >= 2000 and <= 2100)
        {
            year = py;
        }

        DateOnly start = new(year, 1, 1);
        DateOnly end = new(year, 12, 31);
        DateOnly prevStart = new(year - 1, 1, 1);
        DateOnly prevEnd = new(year - 1, 12, 31);
        bool isCurrent = year == today.Year;

        var core = AggregateRange(games, start, end, prevStart, prevEnd, today, coverUrlBuilder, headerUrlBuilder);
        var months = BuildYearMonths(games, year);
        var milestones = BuildAnnualMilestones(core, months);

        string title = $"{year} 年度游玩年鉴";
        string subtitle = isCurrent
            ? $"截至 {today.Month} 月 {today.Day} 日 · 年度进行中（已度过 {core.Kpi.ElapsedCalendarDays} 天）"
            : $"{year}.01.01 — {year}.12.31 · 完整自然年";

        string headline = BuildYearHeadline(year, core, months, isCurrent);
        string rhythm = BuildYearRhythmComment(core, months, milestones);

        return new PeriodViewPayloadDto
        {
            Mode = "year",
            Anchor = year.ToString(CultureInfo.InvariantCulture),
            PeriodTitle = title,
            PeriodSubtitle = subtitle,
            IsCurrentPeriod = isCurrent,
            PrevAnchor = (year - 1).ToString(CultureInfo.InvariantCulture),
            NextAnchor = (year + 1).ToString(CultureInfo.InvariantCulture),
            CanGoNext = year + 1 <= today.Year,
            HeadlineInsight = headline,
            RhythmComment = rhythm,
            Kpi = core.Kpi,
            HeroGame = core.Games.FirstOrDefault(),
            Games = core.Games,
            Days = core.Days,
            Weekdays = core.Weekdays,
            Months = months,
            Appreciation = core.Appreciation,
            Studios = core.Studios.Take(8).ToList(),
            Tags = core.Tags.Take(14).ToList(),
            Milestones = milestones
        };
    }

    private sealed class RangeAggregationResult
    {
        public required PeriodKpiDto Kpi { get; init; }
        public required List<PeriodGameStatDto> Games { get; init; }
        public required List<DayBucketDto> Days { get; init; }
        public required List<LabelMinutesDto> Weekdays { get; init; }
        public required AppreciationSummaryDto Appreciation { get; init; }
        public required List<StudioStatDto> Studios { get; init; }
        public required List<TagStatDto> Tags { get; init; }
    }

    private static RangeAggregationResult AggregateRange(
        IReadOnlyList<RawGameSnapshot> games,
        DateOnly start,
        DateOnly end,
        DateOnly prevStart,
        DateOnly prevEnd,
        DateOnly today,
        Func<Guid, bool, string?> coverUrlBuilder,
        Func<Guid, bool, string?> headerUrlBuilder)
    {
        bool preferPersonalRating = games.Any(g => g.MyRate > 0);

        int totalMinutes = 0;
        int prevTotalMinutes = 0;
        var perGameMinutes = new Dictionary<Guid, int>();
        var perGameActiveDays = new Dictionary<Guid, int>();
        var gameMap = new Dictionary<Guid, RawGameSnapshot>();
        var lastOverallPlayDate = new Dictionary<Guid, DateOnly>();

        var perDayGameMinutes = new Dictionary<DateOnly, List<(Guid GameId, string Title, int Minutes)>>();
        var newAddedInPeriod = new List<RawGameSnapshot>();

        foreach (var g in games)
        {
            gameMap[g.Uuid] = g;

            if (g.AddTime.HasValue)
            {
                DateOnly addDate = DateOnly.FromDateTime(g.AddTime.Value);
                if (addDate >= start && addDate <= end)
                {
                    newAddedInPeriod.Add(g);
                }
            }

            if (g.DailyMinutes.Count > 0)
            {
                DateOnly maxDate = g.DailyMinutes.Where(kv => kv.Value > 0).Select(kv => kv.Key).DefaultIfEmpty().Max();
                if (maxDate != default)
                {
                    lastOverallPlayDate[g.Uuid] = maxDate;
                }
            }

            int gamePeriodSum = 0;
            int gamePeriodDays = 0;

            foreach (var (date, mins) in g.DailyMinutes)
            {
                if (mins <= 0) continue;

                if (date >= start && date <= end)
                {
                    gamePeriodSum += mins;
                    gamePeriodDays++;
                    totalMinutes += mins;

                    if (!perDayGameMinutes.TryGetValue(date, out var list))
                    {
                        list = new List<(Guid, string, int)>();
                        perDayGameMinutes[date] = list;
                    }
                    list.Add((g.Uuid, g.Name, mins));
                }
                else if (date >= prevStart && date <= prevEnd)
                {
                    prevTotalMinutes += mins;
                }
            }

            if (gamePeriodSum > 0)
            {
                perGameMinutes[g.Uuid] = gamePeriodSum;
                perGameActiveDays[g.Uuid] = gamePeriodDays;
            }
        }

        // Rank games played in this period
        var orderedGameIds = perGameMinutes
            .OrderByDescending(kv => kv.Value)
            .ThenByDescending(kv => perGameActiveDays.GetValueOrDefault(kv.Key))
            .ThenBy(kv => gameMap[kv.Key].Name, StringComparer.CurrentCulture)
            .Select(kv => kv.Key)
            .ToList();

        // Assign stable harmonious color palette slots: Top 0..4 get palette 0..4, rank >=5 gets slot 5 ("other" slate)
        var colorSlotByGame = new Dictionary<Guid, int>();
        for (int i = 0; i < orderedGameIds.Count; i++)
        {
            colorSlotByGame[orderedGameIds[i]] = i < 5 ? i : 5;
        }

        int completedInPeriodCount = 0;
        var rankedGames = new List<PeriodGameStatDto>(orderedGameIds.Count);

        // Count completed in period across all library games whose final play record falls in [start, end] and status == Played
        foreach (var g in games)
        {
            if (g.PlayTypeCode == 2 &&
                lastOverallPlayDate.TryGetValue(g.Uuid, out var lastDate) &&
                lastDate >= start && lastDate <= end)
            {
                completedInPeriodCount++;
            }
        }

        for (int i = 0; i < orderedGameIds.Count; i++)
        {
            Guid id = orderedGameIds[i];
            var g = gameMap[id];
            int mins = perGameMinutes[id];
            bool completedHere = g.PlayTypeCode == 2 &&
                                 lastOverallPlayDate.TryGetValue(id, out var ld) &&
                                 ld >= start && ld <= end;

            (double? ratingVal, bool isPersonal) = ResolveGameRating(g, preferPersonalRating);

            rankedGames.Add(new PeriodGameStatDto
            {
                Rank = i + 1,
                Id = id.ToString("N"),
                Title = g.Name,
                Subtitle = BuildSubtitle(g.Name, g.OriginalName, g.ChineseName),
                Developer = string.IsNullOrWhiteSpace(g.Developer) ? "未知会社" : g.Developer,
                CoverUrl = coverUrlBuilder(id, !string.IsNullOrWhiteSpace(g.CoverImagePath)),
                HeaderUrl = headerUrlBuilder(id, !string.IsNullOrWhiteSpace(g.HeaderImagePath)),
                Minutes = mins,
                ActiveDays = perGameActiveDays[id],
                ShareRatio = totalMinutes > 0 ? Math.Round(mins / (double)totalMinutes, 4) : 0,
                PlayStatus = MapStatusCode(g.PlayTypeCode),
                PlayStatusLabel = MapStatusLabel(g.PlayTypeCode),
                CompletedInPeriod = completedHere,
                RatingValue = ratingVal,
                RatingIsPersonal = isPersonal,
                ColorIndex = colorSlotByGame[id]
            });
        }

        // Build daily buckets & adaptive 5-step heatmap levels
        int totalCalendarDays = end.DayNumber - start.DayNumber + 1;
        var rawDayTotals = new List<int>();
        for (DateOnly d = start; d <= end; d = d.AddDays(1))
        {
            if (perDayGameMinutes.TryGetValue(d, out var slices))
            {
                int sum = slices.Sum(s => s.Minutes);
                if (sum > 0) rawDayTotals.Add(sum);
            }
        }

        double[] thresholds = ComputeHeatmapThresholds(rawDayTotals);
        var days = new List<DayBucketDto>(totalCalendarDays);
        int[] weekdayMinutes = new int[7];
        int[] weekdayActiveDays = new int[7];

        int activeDays = 0;
        int curStreak = 0;
        int bestStreak = 0;
        DateOnly curStreakStart = start;
        DateOnly bestStreakStart = default;
        DateOnly bestStreakEnd = default;

        for (DateOnly d = start; d <= end; d = d.AddDays(1))
        {
            int wd = GetMondayZeroIndex(d.DayOfWeek);
            int dayTotal = 0;
            var breakdown = new List<DayGameSliceDto>();

            if (perDayGameMinutes.TryGetValue(d, out var slices))
            {
                foreach (var s in slices.OrderByDescending(x => x.Minutes))
                {
                    dayTotal += s.Minutes;
                    breakdown.Add(new DayGameSliceDto
                    {
                        Id = s.GameId.ToString("N"),
                        Title = s.Title,
                        Minutes = s.Minutes,
                        ColorIndex = colorSlotByGame.GetValueOrDefault(s.GameId, 5)
                    });
                }
            }

            if (dayTotal > 0)
            {
                activeDays++;
                weekdayMinutes[wd] += dayTotal;
                weekdayActiveDays[wd]++;

                if (curStreak == 0) curStreakStart = d;
                curStreak++;
                if (curStreak > bestStreak)
                {
                    bestStreak = curStreak;
                    bestStreakStart = curStreakStart;
                    bestStreakEnd = d;
                }
            }
            else
            {
                curStreak = 0;
            }

            string dayLabel = totalCalendarDays <= 7
                ? WeekdayLabels[wd]
                : $"{d.Day}日";

            days.Add(new DayBucketDto
            {
                Date = d.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
                Label = dayLabel,
                DayOfMonth = d.Day,
                WeekdayIndex = wd,
                IsFuture = d > today,
                IsToday = d == today,
                TotalMinutes = dayTotal,
                Level = ClassifyHeatmapLevel(dayTotal, thresholds),
                Breakdown = breakdown
            });
        }

        int peakWeekdayMinutes = weekdayMinutes.Max();
        var weekdays = new List<LabelMinutesDto>(7);
        for (int i = 0; i < 7; i++)
        {
            weekdays.Add(new LabelMinutesDto
            {
                Key = $"wd-{i}",
                Label = WeekdayLabels[i],
                Sublabel = weekdayActiveDays[i] > 0 ? $"{weekdayActiveDays[i]} 天活跃" : "无记录",
                Minutes = weekdayMinutes[i],
                ActiveDays = weekdayActiveDays[i],
                IsPeak = peakWeekdayMinutes > 0 && weekdayMinutes[i] == peakWeekdayMinutes
            });
        }

        int elapsedDays = end <= today
            ? totalCalendarDays
            : (start > today ? 1 : Math.Clamp(today.DayNumber - start.DayNumber + 1, 1, totalCalendarDays));

        (double? deltaRatio, string deltaDir, string deltaText) = ComputeDelta(totalMinutes, prevTotalMinutes);

        string streakRange = bestStreak <= 0
            ? "暂无连续记录"
            : (bestStreak == 1
                ? $"{bestStreakStart.Month}月{bestStreakStart.Day}日"
                : $"{bestStreakStart.Month}.{bestStreakStart.Day:D2} – {bestStreakEnd.Month}.{bestStreakEnd.Day:D2}");

        var kpi = new PeriodKpiDto
        {
            TotalMinutes = totalMinutes,
            PrevTotalMinutes = prevTotalMinutes,
            DeltaRatio = deltaRatio,
            DeltaDirection = deltaDir,
            DeltaText = deltaText,
            ActiveDays = activeDays,
            ElapsedCalendarDays = elapsedDays,
            TotalCalendarDays = totalCalendarDays,
            ActiveDailyAvgMinutes = activeDays > 0 ? (int)Math.Round(totalMinutes / (double)activeDays) : 0,
            CalendarDailyAvgMinutes = elapsedDays > 0 ? (int)Math.Round(totalMinutes / (double)elapsedDays) : 0,
            LongestStreakDays = bestStreak,
            StreakRangeText = streakRange,
            PlayedGamesCount = rankedGames.Count,
            CompletedInPeriodCount = completedInPeriodCount,
            NewAddedCount = newAddedInPeriod.Count
        };

        var appreciation = BuildAppreciationSummary(
            orderedGameIds.Select(id => gameMap[id]).ToList(),
            newAddedInPeriod,
            preferPersonalRating,
            coverUrlBuilder);

        var studios = BuildStudioRanking(orderedGameIds, perGameMinutes, gameMap, totalMinutes);
        var tags = BuildTagRanking(orderedGameIds, perGameMinutes, gameMap, totalMinutes);

        return new RangeAggregationResult
        {
            Kpi = kpi,
            Games = rankedGames,
            Days = days,
            Weekdays = weekdays,
            Appreciation = appreciation,
            Studios = studios,
            Tags = tags
        };
    }

    private static List<LabelMinutesDto> BuildIntraMonthWeeks(IReadOnlyList<DayBucketDto> monthDays, DateOnly monthStart, DateOnly monthEnd)
    {
        var buckets = new List<(DateOnly WStart, DateOnly WEnd, int Minutes, int ActiveDays)>();
        DateOnly cursor = monthStart;
        while (cursor <= monthEnd)
        {
            int wd = GetMondayZeroIndex(cursor.DayOfWeek);
            DateOnly segEnd = cursor.AddDays(6 - wd);
            if (segEnd > monthEnd) segEnd = monthEnd;

            int mins = 0;
            int active = 0;
            foreach (var d in monthDays)
            {
                if (d.DayOfMonth >= cursor.Day && d.DayOfMonth <= segEnd.Day)
                {
                    mins += d.TotalMinutes;
                    if (d.TotalMinutes > 0) active++;
                }
            }

            buckets.Add((cursor, segEnd, mins, active));
            cursor = segEnd.AddDays(1);
        }

        int peak = buckets.Count > 0 ? buckets.Max(b => b.Minutes) : 0;
        var list = new List<LabelMinutesDto>(buckets.Count);
        for (int i = 0; i < buckets.Count; i++)
        {
            var b = buckets[i];
            list.Add(new LabelMinutesDto
            {
                Key = $"W{i + 1}",
                Label = $"W{i + 1}",
                Sublabel = $"{b.WStart.Month}.{b.WStart.Day}–{b.WEnd.Day}",
                Minutes = b.Minutes,
                ActiveDays = b.ActiveDays,
                IsPeak = peak > 0 && b.Minutes == peak,
                Anchor = GetMonday(b.WStart).ToString("yyyy-MM-dd", CultureInfo.InvariantCulture)
            });
        }
        return list;
    }

    private static List<MonthBucketDto> BuildYearMonths(IReadOnlyList<RawGameSnapshot> games, int year)
    {
        int[] monthMins = new int[12];
        var monthActiveDates = Enumerable.Range(0, 12).Select(_ => new HashSet<DateOnly>()).ToArray();
        var monthGameMins = Enumerable.Range(0, 12).Select(_ => new Dictionary<string, int>()).ToArray();

        foreach (var g in games)
        {
            foreach (var (date, mins) in g.DailyMinutes)
            {
                if (mins <= 0 || date.Year != year) continue;
                int m = date.Month - 1;
                monthMins[m] += mins;
                monthActiveDates[m].Add(date);
                monthGameMins[m][g.Name] = monthGameMins[m].GetValueOrDefault(g.Name) + mins;
            }
        }

        int peak = monthMins.Max();
        var result = new List<MonthBucketDto>(12);
        for (int i = 0; i < 12; i++)
        {
            string? topTitle = monthGameMins[i].Count > 0
                ? monthGameMins[i].OrderByDescending(kv => kv.Value).First().Key
                : null;

            result.Add(new MonthBucketDto
            {
                Month = i + 1,
                Label = $"{i + 1}月",
                Minutes = monthMins[i],
                ActiveDays = monthActiveDates[i].Count,
                GamesCount = monthGameMins[i].Count,
                TopGameTitle = topTitle,
                IsPeak = peak > 0 && monthMins[i] == peak
            });
        }
        return result;
    }

    private static AnnualMilestonesDto BuildAnnualMilestones(RangeAggregationResult core, IReadOnlyList<MonthBucketDto> months)
    {
        var peakDay = core.Days.OrderByDescending(d => d.TotalMinutes).FirstOrDefault();
        var peakMonth = months.OrderByDescending(m => m.Minutes).FirstOrDefault();

        string peakDayDateStr = "暂无记录";
        string peakDayGame = "—";
        int peakDayMins = 0;

        if (peakDay is not null && peakDay.TotalMinutes > 0 &&
            DateOnly.TryParseExact(peakDay.Date, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var pd))
        {
            peakDayDateStr = $"{pd.Month} 月 {pd.Day} 日 · {WeekdayLabels[peakDay.WeekdayIndex]}";
            peakDayMins = peakDay.TotalMinutes;
            peakDayGame = peakDay.Breakdown.FirstOrDefault()?.Title ?? "—";
        }

        return new AnnualMilestonesDto
        {
            PeakDayDate = peakDayDateStr,
            PeakDayMinutes = peakDayMins,
            PeakDayTopGame = peakDayGame,
            PeakMonthLabel = peakMonth is { Minutes: > 0 } ? $"{peakMonth.Month} 月" : "暂无",
            PeakMonthMinutes = peakMonth?.Minutes ?? 0,
            PeakMonthActiveDays = peakMonth?.ActiveDays ?? 0,
            LongestStreakDays = core.Kpi.LongestStreakDays,
            LongestStreakRange = core.Kpi.StreakRangeText,
            CompletedCount = core.Kpi.CompletedInPeriodCount,
            PlayedCount = core.Kpi.PlayedGamesCount,
            NewAddedCount = core.Kpi.NewAddedCount
        };
    }

    private static AppreciationSummaryDto BuildAppreciationSummary(
        IReadOnlyList<RawGameSnapshot> periodPlayedGames,
        IReadOnlyList<RawGameSnapshot> newAddedGames,
        bool preferPersonalRating,
        Func<Guid, bool, string?> coverUrlBuilder)
    {
        var statusGroups = new (int Code, string Key, string Label)[]
        {
            (2, "played", "已通关"),
            (1, "playing", "攻略中"),
            (3, "shelved", "搁置"),
            (4, "abandoned", "弃坑"),
            (5, "want", "想玩"),
            (0, "none", "未标记")
        };

        int total = periodPlayedGames.Count;
        var dist = new List<StatusCountDto>();
        foreach (var sg in statusGroups)
        {
            int count = periodPlayedGames.Count(g => g.PlayTypeCode == sg.Code);
            if (count <= 0) continue;
            dist.Add(new StatusCountDto
            {
                Status = sg.Key,
                Label = sg.Label,
                Count = count,
                ShareRatio = total > 0 ? Math.Round(count / (double)total, 4) : 0
            });
        }

        var personalScores = periodPlayedGames.Where(g => g.MyRate > 0).Select(g => (double)g.MyRate).ToList();
        var publicScores = periodPlayedGames.Where(g => g.PublicRating > 0).Select(g => (double)g.PublicRating).ToList();

        double? avgRating = null;
        bool ratingIsPersonal = false;
        int ratedCount = 0;

        if (preferPersonalRating && personalScores.Count > 0)
        {
            avgRating = Math.Round(personalScores.Average(), 1);
            ratingIsPersonal = true;
            ratedCount = personalScores.Count;
        }
        else if (publicScores.Count > 0)
        {
            avgRating = Math.Round(publicScores.Average(), 1);
            ratingIsPersonal = false;
            ratedCount = publicScores.Count;
        }

        var addedDtos = newAddedGames
            .OrderByDescending(g => g.AddTime)
            .Take(6)
            .Select(g => new SimpleGameBadgeDto
            {
                Id = g.Uuid.ToString("N"),
                Title = g.Name,
                CoverUrl = coverUrlBuilder(g.Uuid, !string.IsNullOrWhiteSpace(g.CoverImagePath)),
                DateText = g.AddTime.HasValue ? $"{g.AddTime.Value.Month}.{g.AddTime.Value.Day:D2} 入库" : "新入库"
            })
            .ToList();

        return new AppreciationSummaryDto
        {
            AverageRating = avgRating,
            RatingIsPersonal = ratingIsPersonal,
            RatedCount = ratedCount,
            StatusDistribution = dist,
            NewAddedGames = addedDtos
        };
    }

    private static List<StudioStatDto> BuildStudioRanking(
        IReadOnlyList<Guid> orderedGameIds,
        IReadOnlyDictionary<Guid, int> perGameMinutes,
        IReadOnlyDictionary<Guid, RawGameSnapshot> gameMap,
        int periodTotalMinutes)
    {
        var studioMins = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);
        var studioGames = new Dictionary<string, List<(string Title, int Mins)>>(StringComparer.OrdinalIgnoreCase);
        var studioDisplay = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);

        foreach (Guid id in orderedGameIds)
        {
            var g = gameMap[id];
            int mins = perGameMinutes[id];
            var studios = SplitStudios(g.Developer);
            if (studios.Count == 0) continue;

            foreach (string st in studios)
            {
                studioDisplay.TryAdd(st, st);
                studioMins[st] = studioMins.GetValueOrDefault(st) + mins;
                if (!studioGames.TryGetValue(st, out var list))
                {
                    list = new List<(string, int)>();
                    studioGames[st] = list;
                }
                list.Add((g.Name, mins));
            }
        }

        return studioMins
            .OrderByDescending(kv => kv.Value)
            .ThenByDescending(kv => studioGames[kv.Key].Count)
            .Select(kv =>
            {
                var gList = studioGames[kv.Key];
                string rep = gList.OrderByDescending(x => x.Mins).First().Title;
                return new StudioStatDto
                {
                    Name = studioDisplay[kv.Key],
                    Minutes = kv.Value,
                    GamesCount = gList.Count,
                    ShareRatio = periodTotalMinutes > 0 ? Math.Round(kv.Value / (double)periodTotalMinutes, 4) : 0,
                    RepresentativeGame = rep
                };
            })
            .ToList();
    }

    private static List<TagStatDto> BuildTagRanking(
        IReadOnlyList<Guid> orderedGameIds,
        IReadOnlyDictionary<Guid, int> perGameMinutes,
        IReadOnlyDictionary<Guid, RawGameSnapshot> gameMap,
        int periodTotalMinutes)
    {
        var studioNames = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        foreach (var g in gameMap.Values)
        {
            if (!string.IsNullOrWhiteSpace(g.Developer))
            {
                studioNames.Add(g.Developer.Trim());
                foreach (var st in SplitStudios(g.Developer))
                {
                    studioNames.Add(st);
                }
            }
        }

        List<TagStatDto> Compute(bool filterNoise)
        {
            var tagMins = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);
            var tagCount = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);
            var tagDisplay = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);

            foreach (Guid id in orderedGameIds)
            {
                var g = gameMap[id];
                int mins = perGameMinutes[id];
                var seenInGame = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

                foreach (string rawTag in g.Tags)
                {
                    string tag = rawTag.Trim();
                    if (tag.Length is < 2 or > 18) continue;
                    if (filterNoise && (BoilerplateTags.Contains(tag) || studioNames.Contains(tag))) continue;
                    if (!seenInGame.Add(tag)) continue;

                    tagDisplay.TryAdd(tag, tag);
                    tagMins[tag] = tagMins.GetValueOrDefault(tag) + mins;
                    tagCount[tag] = tagCount.GetValueOrDefault(tag) + 1;
                }
            }

            int maxMins = tagMins.Count > 0 ? tagMins.Values.Max() : 0;
            return tagMins
                .OrderByDescending(kv => kv.Value)
                .ThenByDescending(kv => tagCount[kv.Key])
                .Select(kv => new TagStatDto
                {
                    Name = tagDisplay[kv.Key],
                    Minutes = kv.Value,
                    GamesCount = tagCount[kv.Key],
                    WeightRatio = periodTotalMinutes > 0
                        ? Math.Clamp(Math.Round(kv.Value / (double)periodTotalMinutes, 4), 0, 1)
                        : (maxMins > 0 ? Math.Round(kv.Value / (double)maxMins, 4) : 0)
                })
                .ToList();
        }

        var filtered = Compute(filterNoise: true);
        return filtered.Count >= 3 ? filtered : Compute(filterNoise: false);
    }

    private static string BuildWeekHeadline(RangeAggregationResult core, DayBucketDto? peakDay, bool isCurrent)
    {
        if (core.Kpi.TotalMinutes <= 0 || core.Games.Count == 0)
        {
            return isCurrent
                ? "本周尚未留下推作足迹，不妨挑个安静的夜晚打开心仪的故事。"
                : "这一周暂未记录游玩时光，留白也是生活节奏的一部分。";
        }

        var top = core.Games[0];
        int sharePct = (int)Math.Round(top.ShareRatio * 100);
        string timeText = FormatHoursEditorial(core.Kpi.TotalMinutes);

        if (core.Games.Count == 1)
        {
            return $"专一沉浸的一周：你将全部 {timeText} 都献给了《{top.Title}》。";
        }

        if (sharePct >= 55 && peakDay is { TotalMinutes: > 0 })
        {
            return $"你把 {sharePct}% 的时间留给了《{top.Title}》，{WeekdayLabels[peakDay.WeekdayIndex]}是本周最投入的一天。";
        }

        return $"本周在 {core.Games.Count} 部作品间流连 {timeText}，《{top.Title}》领跑你的推作时光。";
    }

    private static string BuildWeekRhythmComment(RangeAggregationResult core, DayBucketDto? peakDay)
    {
        if (core.Kpi.TotalMinutes <= 0)
        {
            return core.Kpi.PrevTotalMinutes > 0
                ? $"上周曾投入 {FormatHoursEditorial(core.Kpi.PrevTotalMinutes)}，本周处于休整状态。"
                : "连续两周保持宁静，等待下一部让你心动的新作。";
        }

        string peakPart = peakDay is { TotalMinutes: > 0 }
            ? $"{WeekdayLabels[peakDay.WeekdayIndex]}单日推了 {FormatHoursEditorial(peakDay.TotalMinutes)}，为全周峰值"
            : $"共活跃 {core.Kpi.ActiveDays} 天";

        string deltaPart = core.Kpi.DeltaDirection switch
        {
            "up" => $"较上周增长 {core.Kpi.DeltaText.TrimStart('↑', ' ')}",
            "down" => $"较上周回落 {core.Kpi.DeltaText.TrimStart('↓', ' ')}",
            "new" => "较上周重新开启了推作节奏",
            _ => "与上周节奏基本持平"
        };

        return $"{peakPart}；整体时长{deltaPart}。";
    }

    private static string BuildMonthHeadline(int month, RangeAggregationResult core, bool isCurrent)
    {
        if (core.Kpi.TotalMinutes <= 0 || core.Games.Count == 0)
        {
            return isCurrent
                ? $"{month} 月的故事刚刚翻开，期待本月第一段难忘的邂逅。"
                : $"{month} 月没有留下游玩记录，可通过右上角切换浏览其他活跃月份。";
        }

        var top = core.Games[0];
        int sharePct = (int)Math.Round(top.ShareRatio * 100);
        var peakWeekday = core.Weekdays.FirstOrDefault(w => w.IsPeak);
        string timeText = FormatHoursEditorial(core.Kpi.TotalMinutes);

        if (sharePct >= 50 && peakWeekday is { Minutes: > 0 })
        {
            return $"你把本月 {sharePct}% 的时间留给了《{top.Title}》，{peakWeekday.Label}是你最容易沉浸推 Gal 的日子。";
        }

        return $"{month} 月累计在 {core.Games.Count} 部作品中度过 {timeText}，《{top.Title}》是当之无愧的月度主角。";
    }

    private static string BuildMonthRhythmComment(RangeAggregationResult core, IReadOnlyList<LabelMinutesDto> monthWeeks)
    {
        if (core.Kpi.TotalMinutes <= 0) return "本月暂无游玩分布数据。";

        var peakW = monthWeeks.FirstOrDefault(w => w.IsPeak);
        var peakWd = core.Weekdays.FirstOrDefault(w => w.IsPeak);

        string wText = peakW is not null ? $"{peakW.Label}（{peakW.Sublabel}）最为密集" : "";
        string wdText = peakWd is not null ? $"偏爱在{peakWd.Label}打开游戏" : "";

        if (!string.IsNullOrEmpty(wText) && !string.IsNullOrEmpty(wdText))
        {
            return $"月内节奏以 {wText}，一周之中最{wdText}。";
        }
        return wText + wdText;
    }

    private static string BuildYearHeadline(int year, RangeAggregationResult core, IReadOnlyList<MonthBucketDto> months, bool isCurrent)
    {
        if (core.Kpi.TotalMinutes <= 0 || core.Games.Count == 0)
        {
            return $"{year} 年暂未记录游玩足迹，切换年份以翻阅过往的个人年鉴。";
        }

        string timeText = FormatHoursEditorial(core.Kpi.TotalMinutes);
        int activeMonths = months.Count(m => m.Minutes > 0);
        var peakMonth = months.FirstOrDefault(m => m.IsPeak);

        if (peakMonth is { Minutes: > 0 })
        {
            return $"{year} 年跨越 {activeMonths} 个活跃月份、{core.Kpi.ActiveDays} 个日夜，累计沉浸 {timeText}；{peakMonth.Month} 月是全年最炽热的篇章。";
        }

        return $"{year} 年共与 {core.Games.Count} 部作品相遇，累计留下 {timeText} 的阅读记忆。";
    }

    private static string BuildYearRhythmComment(
        RangeAggregationResult core,
        IReadOnlyList<MonthBucketDto> months,
        AnnualMilestonesDto milestones)
    {
        if (core.Kpi.TotalMinutes <= 0) return "暂无年度趋势洞察。";

        string studioNote = core.Studios.Count > 0 ? $"最常相伴的制作会社是「{core.Studios[0].Name}」" : "";
        string tagNote = core.Tags.Count >= 2 ? $"高频偏爱「{core.Tags[0].Name} · {core.Tags[1].Name}」题材" : "";

        if (!string.IsNullOrEmpty(studioNote) && !string.IsNullOrEmpty(tagNote))
        {
            return $"{studioNote}，{tagNote}；最长连续推作 {milestones.LongestStreakDays} 天。";
        }
        return $"全年共涉猎 {core.Games.Count} 部作品，最长连续打卡 {milestones.LongestStreakDays} 天。";
    }

    private static string FormatHoursEditorial(int minutes)
    {
        if (minutes < 60) return $"{minutes} 分钟";
        return $"{minutes / 60.0:F1} 小时";
    }

    private static (double? Ratio, string Direction, string Text) ComputeDelta(int current, int previous)
    {
        if (previous <= 0 && current <= 0)
        {
            return (0, "flat", "与上期持平");
        }
        if (previous <= 0 && current > 0)
        {
            return (null, "new", "上期无记录");
        }

        double ratio = (current - previous) / (double)previous;
        if (Math.Abs(ratio) < 0.005)
        {
            return (0, "flat", "与上期持平");
        }

        double pct = Math.Abs(ratio) * 100.0;
        string pctStr = pct >= 1000
            ? "999%+"
            : (pct >= 100 ? $"{Math.Round(pct):F0}%" : $"{pct:F1}%");
        return ratio > 0
            ? (Math.Round(ratio, 4), "up", $"↑ {pctStr}")
            : (Math.Round(ratio, 4), "down", $"↓ {pctStr}");
    }

    private static double[] ComputeHeatmapThresholds(IReadOnlyList<int> nonZeroMinutes)
    {
        if (nonZeroMinutes.Count == 0)
        {
            return new double[] { 30, 90, 180 };
        }

        var sorted = nonZeroMinutes.OrderBy(x => x).ToList();
        double Q(double p)
        {
            double idx = (sorted.Count - 1) * p;
            int lo = (int)Math.Floor(idx);
            int hi = (int)Math.Ceiling(idx);
            if (lo == hi) return sorted[lo];
            return sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo);
        }

        double t1 = Math.Max(15, Q(0.28));
        double t2 = Math.Max(t1 + 15, Q(0.58));
        double t3 = Math.Max(t2 + 20, Q(0.84));
        return new[] { t1, t2, t3 };
    }

    private static int ClassifyHeatmapLevel(int minutes, double[] thresholds)
    {
        if (minutes <= 0) return 0;
        if (minutes <= thresholds[0]) return 1;
        if (minutes <= thresholds[1]) return 2;
        if (minutes <= thresholds[2]) return 3;
        return 4;
    }

    private static (double? Value, bool IsPersonal) ResolveGameRating(RawGameSnapshot g, bool preferPersonal)
    {
        if (g.MyRate > 0)
        {
            return (g.MyRate, true);
        }
        if (!preferPersonal && g.PublicRating > 0)
        {
            return (Math.Round(g.PublicRating, 1), false);
        }
        if (g.PublicRating > 0)
        {
            return (Math.Round(g.PublicRating, 1), false);
        }
        return (null, false);
    }

    private static List<string> SplitStudios(string? raw)
    {
        if (string.IsNullOrWhiteSpace(raw)) return new List<string>();
        return raw
            .Split(StudioSplitDelimiters, StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
            .Where(s => !string.IsNullOrWhiteSpace(s) && !string.Equals(s, "未知", StringComparison.Ordinal))
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();
    }

    private static string BuildSubtitle(string display, string original, string chinese)
    {
        if (!string.IsNullOrWhiteSpace(original) &&
            !string.Equals(original, display, StringComparison.OrdinalIgnoreCase))
        {
            return original;
        }
        if (!string.IsNullOrWhiteSpace(chinese) &&
            !string.Equals(chinese, display, StringComparison.OrdinalIgnoreCase))
        {
            return chinese;
        }
        return string.Empty;
    }

    private static string NormalizeMode(string? mode)
    {
        return mode?.Trim().ToLowerInvariant() switch
        {
            "month" => "month",
            "year" => "year",
            _ => "week"
        };
    }

    private static DateOnly GetMonday(DateOnly d)
    {
        int offset = GetMondayZeroIndex(d.DayOfWeek);
        return d.AddDays(-offset);
    }

    private static int GetMondayZeroIndex(DayOfWeek dow)
    {
        return dow == DayOfWeek.Sunday ? 6 : ((int)dow - 1);
    }

    private static string MapStatusCode(int code) => code switch
    {
        1 => "playing",
        2 => "played",
        3 => "shelved",
        4 => "abandoned",
        5 => "want",
        _ => "none"
    };

    private static string MapStatusLabel(int code) => code switch
    {
        1 => "攻略中",
        2 => "已通关",
        3 => "搁置",
        4 => "弃坑",
        5 => "想玩",
        _ => "未标记"
    };
}
