using System.Text.Json.Serialization;

namespace PotatoVN.PlayReport.Models;

/// <summary>
/// Thread-safe, host-decoupled snapshot of a single Galgame entry.
/// Can be mapped from GalgameManager.Models.Galgame at runtime or from LiteDB during offline verification.
/// </summary>
public sealed class RawGameSnapshot
{
    public Guid Uuid { get; init; }
    public string Name { get; init; } = string.Empty;
    public string OriginalName { get; init; } = string.Empty;
    public string ChineseName { get; init; } = string.Empty;
    public string Developer { get; init; } = string.Empty;
    public string? CoverImagePath { get; init; }
    public string? HeaderImagePath { get; init; }
    /// <summary>
    /// 0=None, 1=Playing, 2=Played, 3=Shelved, 4=Abandoned, 5=WantToPlay
    /// </summary>
    public int PlayTypeCode { get; init; }
    public int MyRate { get; init; }
    public float PublicRating { get; init; }
    public DateTime? AddTime { get; init; }
    public DateTime? ReleaseDate { get; init; }
    public int TotalPlayTimeMinutes { get; init; }
    public int PlayCount { get; init; }
    public IReadOnlyList<string> Tags { get; init; } = Array.Empty<string>();
    public IReadOnlyDictionary<DateOnly, int> DailyMinutes { get; init; } = new Dictionary<DateOnly, int>();
}

public sealed class FullReportDatasetDto
{
    [JsonPropertyName("generatedAt")]
    public string GeneratedAt { get; init; } = string.Empty;

    [JsonPropertyName("today")]
    public string Today { get; init; } = string.Empty;

    [JsonPropertyName("theme")]
    public string Theme { get; init; } = "dark";

    [JsonPropertyName("librarySummary")]
    public LibrarySummaryDto LibrarySummary { get; init; } = new();

    [JsonPropertyName("defaultAnchors")]
    public DefaultAnchorsDto DefaultAnchors { get; init; } = new();

    [JsonPropertyName("availableYears")]
    public IReadOnlyList<int> AvailableYears { get; init; } = Array.Empty<int>();

    [JsonPropertyName("games")]
    public IReadOnlyList<GameCatalogItemDto> Games { get; init; } = Array.Empty<GameCatalogItemDto>();
}

public sealed class LibrarySummaryDto
{
    [JsonPropertyName("totalGames")]
    public int TotalGames { get; init; }

    [JsonPropertyName("playedGames")]
    public int PlayedGames { get; init; }

    [JsonPropertyName("completedGames")]
    public int CompletedGames { get; init; }

    [JsonPropertyName("totalMinutesAllTime")]
    public int TotalMinutesAllTime { get; init; }

    [JsonPropertyName("hasPersonalRatings")]
    public bool HasPersonalRatings { get; init; }

    [JsonPropertyName("earliestPlayDate")]
    public string? EarliestPlayDate { get; init; }

    [JsonPropertyName("latestPlayDate")]
    public string? LatestPlayDate { get; init; }
}

public sealed class DefaultAnchorsDto
{
    [JsonPropertyName("weekStart")]
    public string WeekStart { get; init; } = string.Empty;

    [JsonPropertyName("month")]
    public string Month { get; init; } = string.Empty;

    [JsonPropertyName("year")]
    public int Year { get; init; }
}

public sealed class GameCatalogItemDto
{
    [JsonPropertyName("id")]
    public string Id { get; init; } = string.Empty;

    [JsonPropertyName("title")]
    public string Title { get; init; } = string.Empty;

    [JsonPropertyName("subtitle")]
    public string Subtitle { get; init; } = string.Empty;

    [JsonPropertyName("developer")]
    public string Developer { get; init; } = string.Empty;

    [JsonPropertyName("developers")]
    public IReadOnlyList<string> Developers { get; init; } = Array.Empty<string>();

    [JsonPropertyName("coverUrl")]
    public string? CoverUrl { get; init; }

    [JsonPropertyName("headerUrl")]
    public string? HeaderUrl { get; init; }

    [JsonPropertyName("playStatus")]
    public string PlayStatus { get; init; } = "none";

    [JsonPropertyName("playStatusLabel")]
    public string PlayStatusLabel { get; init; } = "未设置";

    [JsonPropertyName("myRate")]
    public int MyRate { get; init; }

    [JsonPropertyName("publicRating")]
    public double PublicRating { get; init; }

    [JsonPropertyName("addDate")]
    public string? AddDate { get; init; }

    [JsonPropertyName("releaseYear")]
    public int? ReleaseYear { get; init; }

    [JsonPropertyName("firstPlayDate")]
    public string? FirstPlayDate { get; init; }

    [JsonPropertyName("lastPlayDate")]
    public string? LastPlayDate { get; init; }

    [JsonPropertyName("totalMinutes")]
    public int TotalMinutes { get; init; }

    [JsonPropertyName("playCount")]
    public int PlayCount { get; init; }

    [JsonPropertyName("tags")]
    public IReadOnlyList<string> Tags { get; init; } = Array.Empty<string>();

    /// <summary>
    /// Map of "yyyy-MM-dd" -> minutes (> 0)
    /// </summary>
    [JsonPropertyName("daily")]
    public IReadOnlyDictionary<string, int> Daily { get; init; } = new Dictionary<string, int>();
}

public sealed class PeriodViewPayloadDto
{
    [JsonPropertyName("mode")]
    public string Mode { get; init; } = "week"; // "week" | "month" | "year" | "overview"

    [JsonPropertyName("anchor")]
    public string Anchor { get; init; } = string.Empty; // "2026-12-14" | "2026-12" | "2026" | "all"

    [JsonPropertyName("periodTitle")]
    public string PeriodTitle { get; init; } = string.Empty;

    [JsonPropertyName("periodSubtitle")]
    public string PeriodSubtitle { get; init; } = string.Empty;

    [JsonPropertyName("isCurrentPeriod")]
    public bool IsCurrentPeriod { get; init; }

    [JsonPropertyName("prevAnchor")]
    public string PrevAnchor { get; init; } = string.Empty;

    [JsonPropertyName("nextAnchor")]
    public string NextAnchor { get; init; } = string.Empty;

    [JsonPropertyName("canGoNext")]
    public bool CanGoNext { get; init; }

    [JsonPropertyName("headlineInsight")]
    public string HeadlineInsight { get; init; } = string.Empty;

    [JsonPropertyName("rhythmComment")]
    public string RhythmComment { get; init; } = string.Empty;

    [JsonPropertyName("kpi")]
    public PeriodKpiDto Kpi { get; init; } = new();

    [JsonPropertyName("heroGame")]
    public PeriodGameStatDto? HeroGame { get; init; }

    [JsonPropertyName("games")]
    public IReadOnlyList<PeriodGameStatDto> Games { get; init; } = Array.Empty<PeriodGameStatDto>();

    [JsonPropertyName("days")]
    public IReadOnlyList<DayBucketDto> Days { get; init; } = Array.Empty<DayBucketDto>();

    [JsonPropertyName("monthWeeks")]
    public IReadOnlyList<LabelMinutesDto> MonthWeeks { get; init; } = Array.Empty<LabelMinutesDto>();

    [JsonPropertyName("weekdays")]
    public IReadOnlyList<LabelMinutesDto> Weekdays { get; init; } = Array.Empty<LabelMinutesDto>();

    [JsonPropertyName("months")]
    public IReadOnlyList<MonthBucketDto> Months { get; init; } = Array.Empty<MonthBucketDto>();

    [JsonPropertyName("appreciation")]
    public AppreciationSummaryDto Appreciation { get; init; } = new();

    [JsonPropertyName("studios")]
    public IReadOnlyList<StudioStatDto> Studios { get; init; } = Array.Empty<StudioStatDto>();

    [JsonPropertyName("tags")]
    public IReadOnlyList<TagStatDto> Tags { get; init; } = Array.Empty<TagStatDto>();

    [JsonPropertyName("milestones")]
    public AnnualMilestonesDto? Milestones { get; init; }

    [JsonPropertyName("overview")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public OverviewDetailDto? Overview { get; init; }
}

public sealed class PeriodKpiDto
{
    [JsonPropertyName("totalMinutes")]
    public int TotalMinutes { get; init; }

    [JsonPropertyName("prevTotalMinutes")]
    public int PrevTotalMinutes { get; init; }

    [JsonPropertyName("deltaRatio")]
    public double? DeltaRatio { get; init; }

    [JsonPropertyName("deltaText")]
    public string DeltaText { get; init; } = string.Empty;

    [JsonPropertyName("deltaDirection")]
    public string DeltaDirection { get; init; } = "flat"; // "up" | "down" | "flat" | "new"

    [JsonPropertyName("activeDays")]
    public int ActiveDays { get; init; }

    [JsonPropertyName("elapsedCalendarDays")]
    public int ElapsedCalendarDays { get; init; }

    [JsonPropertyName("totalCalendarDays")]
    public int TotalCalendarDays { get; init; }

    [JsonPropertyName("activeDailyAvgMinutes")]
    public int ActiveDailyAvgMinutes { get; init; }

    [JsonPropertyName("calendarDailyAvgMinutes")]
    public int CalendarDailyAvgMinutes { get; init; }

    [JsonPropertyName("longestStreakDays")]
    public int LongestStreakDays { get; init; }

    [JsonPropertyName("streakRangeText")]
    public string StreakRangeText { get; init; } = string.Empty;

    [JsonPropertyName("playedGamesCount")]
    public int PlayedGamesCount { get; init; }

    [JsonPropertyName("completedInPeriodCount")]
    public int CompletedInPeriodCount { get; init; }

    [JsonPropertyName("newAddedCount")]
    public int NewAddedCount { get; init; }
}

public sealed class PeriodGameStatDto
{
    [JsonPropertyName("rank")]
    public int Rank { get; init; }

    [JsonPropertyName("id")]
    public string Id { get; init; } = string.Empty;

    [JsonPropertyName("title")]
    public string Title { get; init; } = string.Empty;

    [JsonPropertyName("subtitle")]
    public string Subtitle { get; init; } = string.Empty;

    [JsonPropertyName("developer")]
    public string Developer { get; init; } = string.Empty;

    [JsonPropertyName("coverUrl")]
    public string? CoverUrl { get; init; }

    [JsonPropertyName("headerUrl")]
    public string? HeaderUrl { get; init; }

    [JsonPropertyName("minutes")]
    public int Minutes { get; init; }

    [JsonPropertyName("activeDays")]
    public int ActiveDays { get; init; }

    [JsonPropertyName("shareRatio")]
    public double ShareRatio { get; init; }

    [JsonPropertyName("playStatus")]
    public string PlayStatus { get; init; } = "none";

    [JsonPropertyName("playStatusLabel")]
    public string PlayStatusLabel { get; init; } = "未设置";

    [JsonPropertyName("completedInPeriod")]
    public bool CompletedInPeriod { get; init; }

    [JsonPropertyName("ratingValue")]
    public double? RatingValue { get; init; }

    [JsonPropertyName("ratingIsPersonal")]
    public bool RatingIsPersonal { get; init; }

    [JsonPropertyName("colorIndex")]
    public int ColorIndex { get; init; }
}

public sealed class DayBucketDto
{
    [JsonPropertyName("date")]
    public string Date { get; init; } = string.Empty; // yyyy-MM-dd

    [JsonPropertyName("label")]
    public string Label { get; init; } = string.Empty; // 周一 / 12日

    [JsonPropertyName("dayOfMonth")]
    public int DayOfMonth { get; init; }

    [JsonPropertyName("weekdayIndex")]
    public int WeekdayIndex { get; init; } // 0=Mon .. 6=Sun

    [JsonPropertyName("isFuture")]
    public bool IsFuture { get; init; }

    [JsonPropertyName("isToday")]
    public bool IsToday { get; init; }

    [JsonPropertyName("totalMinutes")]
    public int TotalMinutes { get; init; }

    [JsonPropertyName("level")]
    public int Level { get; init; } // 0..4 heatmap level

    [JsonPropertyName("breakdown")]
    public IReadOnlyList<DayGameSliceDto> Breakdown { get; init; } = Array.Empty<DayGameSliceDto>();
}

public sealed class DayGameSliceDto
{
    [JsonPropertyName("id")]
    public string Id { get; init; } = string.Empty;

    [JsonPropertyName("title")]
    public string Title { get; init; } = string.Empty;

    [JsonPropertyName("minutes")]
    public int Minutes { get; init; }

    [JsonPropertyName("colorIndex")]
    public int ColorIndex { get; init; }
}

public sealed class LabelMinutesDto
{
    [JsonPropertyName("key")]
    public string Key { get; init; } = string.Empty;

    [JsonPropertyName("label")]
    public string Label { get; init; } = string.Empty;

    [JsonPropertyName("sublabel")]
    public string Sublabel { get; init; } = string.Empty;

    [JsonPropertyName("minutes")]
    public int Minutes { get; init; }

    [JsonPropertyName("activeDays")]
    public int ActiveDays { get; init; }

    [JsonPropertyName("isPeak")]
    public bool IsPeak { get; init; }

    [JsonPropertyName("anchor")]
    public string? Anchor { get; init; }
}

public sealed class MonthBucketDto
{
    [JsonPropertyName("month")]
    public int Month { get; init; }

    [JsonPropertyName("label")]
    public string Label { get; init; } = string.Empty;

    [JsonPropertyName("minutes")]
    public int Minutes { get; init; }

    [JsonPropertyName("activeDays")]
    public int ActiveDays { get; init; }

    [JsonPropertyName("gamesCount")]
    public int GamesCount { get; init; }

    [JsonPropertyName("topGameTitle")]
    public string? TopGameTitle { get; init; }

    [JsonPropertyName("isPeak")]
    public bool IsPeak { get; init; }
}

public sealed class AppreciationSummaryDto
{
    [JsonPropertyName("averageRating")]
    public double? AverageRating { get; init; }

    [JsonPropertyName("ratingIsPersonal")]
    public bool RatingIsPersonal { get; init; }

    [JsonPropertyName("ratedCount")]
    public int RatedCount { get; init; }

    [JsonPropertyName("statusDistribution")]
    public IReadOnlyList<StatusCountDto> StatusDistribution { get; init; } = Array.Empty<StatusCountDto>();

    [JsonPropertyName("newAddedGames")]
    public IReadOnlyList<SimpleGameBadgeDto> NewAddedGames { get; init; } = Array.Empty<SimpleGameBadgeDto>();
}

public sealed class StatusCountDto
{
    [JsonPropertyName("status")]
    public string Status { get; init; } = string.Empty;

    [JsonPropertyName("label")]
    public string Label { get; init; } = string.Empty;

    [JsonPropertyName("count")]
    public int Count { get; init; }

    [JsonPropertyName("shareRatio")]
    public double ShareRatio { get; init; }
}

public sealed class SimpleGameBadgeDto
{
    [JsonPropertyName("id")]
    public string Id { get; init; } = string.Empty;

    [JsonPropertyName("title")]
    public string Title { get; init; } = string.Empty;

    [JsonPropertyName("coverUrl")]
    public string? CoverUrl { get; init; }

    [JsonPropertyName("dateText")]
    public string DateText { get; init; } = string.Empty;
}

public sealed class StudioStatDto
{
    [JsonPropertyName("name")]
    public string Name { get; init; } = string.Empty;

    [JsonPropertyName("minutes")]
    public int Minutes { get; init; }

    [JsonPropertyName("gamesCount")]
    public int GamesCount { get; init; }

    [JsonPropertyName("shareRatio")]
    public double ShareRatio { get; init; }

    [JsonPropertyName("representativeGame")]
    public string RepresentativeGame { get; init; } = string.Empty;
}

public sealed class TagStatDto
{
    [JsonPropertyName("name")]
    public string Name { get; init; } = string.Empty;

    [JsonPropertyName("minutes")]
    public int Minutes { get; init; }

    [JsonPropertyName("gamesCount")]
    public int GamesCount { get; init; }

    [JsonPropertyName("weightRatio")]
    public double WeightRatio { get; init; }
}

public sealed class AnnualMilestonesDto
{
    [JsonPropertyName("peakDayDate")]
    public string PeakDayDate { get; init; } = "—";

    [JsonPropertyName("peakDayMinutes")]
    public int PeakDayMinutes { get; init; }

    [JsonPropertyName("peakDayTopGame")]
    public string PeakDayTopGame { get; init; } = string.Empty;

    [JsonPropertyName("peakMonthLabel")]
    public string PeakMonthLabel { get; init; } = "—";

    [JsonPropertyName("peakMonthMinutes")]
    public int PeakMonthMinutes { get; init; }

    [JsonPropertyName("peakMonthActiveDays")]
    public int PeakMonthActiveDays { get; init; }

    [JsonPropertyName("longestStreakDays")]
    public int LongestStreakDays { get; init; }

    [JsonPropertyName("longestStreakRange")]
    public string LongestStreakRange { get; init; } = "—";

    [JsonPropertyName("completedCount")]
    public int CompletedCount { get; init; }

    [JsonPropertyName("playedCount")]
    public int PlayedCount { get; init; }

    [JsonPropertyName("newAddedCount")]
    public int NewAddedCount { get; init; }
}

public sealed class OverviewDetailDto
{
    [JsonPropertyName("spanYearsText")]
    public string SpanYearsText { get; init; } = "生涯累计";

    [JsonPropertyName("spanWatermark")]
    public string SpanWatermark { get; init; } = "ALL TIME";

    [JsonPropertyName("activeYearsCount")]
    public int ActiveYearsCount { get; init; }

    [JsonPropertyName("totalLibraryGames")]
    public int TotalLibraryGames { get; init; }

    [JsonPropertyName("playedGamesCount")]
    public int PlayedGamesCount { get; init; }

    [JsonPropertyName("completedGamesCount")]
    public int CompletedGamesCount { get; init; }

    [JsonPropertyName("loggedMinutesTotal")]
    public int LoggedMinutesTotal { get; init; }

    [JsonPropertyName("legacyUnloggedMinutes")]
    public int LegacyUnloggedMinutes { get; init; }

    [JsonPropertyName("earliestDate")]
    public string? EarliestDate { get; init; }

    [JsonPropertyName("firstGameTitle")]
    public string? FirstGameTitle { get; init; }

    [JsonPropertyName("timelineGranularity")]
    public string TimelineGranularity { get; init; } = "year"; // "year" | "month"

    [JsonPropertyName("timeline")]
    public IReadOnlyList<OverviewTimelineBucketDto> Timeline { get; init; } = Array.Empty<OverviewTimelineBucketDto>();

    [JsonPropertyName("milestones")]
    public OverviewMilestonesDto Milestones { get; init; } = new();
}

public sealed class OverviewTimelineBucketDto
{
    [JsonPropertyName("key")]
    public string Key { get; init; } = string.Empty;

    [JsonPropertyName("label")]
    public string Label { get; init; } = string.Empty;

    [JsonPropertyName("sublabel")]
    public string Sublabel { get; init; } = string.Empty;

    [JsonPropertyName("minutes")]
    public int Minutes { get; init; }

    [JsonPropertyName("activeDays")]
    public int ActiveDays { get; init; }

    [JsonPropertyName("gamesCount")]
    public int GamesCount { get; init; }

    [JsonPropertyName("topGameTitle")]
    public string? TopGameTitle { get; init; }

    [JsonPropertyName("isPeak")]
    public bool IsPeak { get; init; }

    [JsonPropertyName("drillMode")]
    public string DrillMode { get; init; } = "year"; // "year" | "month"

    [JsonPropertyName("drillAnchor")]
    public string DrillAnchor { get; init; } = string.Empty;
}

public sealed class OverviewMilestonesDto
{
    [JsonPropertyName("firstDateText")]
    public string FirstDateText { get; init; } = "暂无记录";

    [JsonPropertyName("firstGameTitle")]
    public string FirstGameTitle { get; init; } = "—";

    [JsonPropertyName("peakDayDate")]
    public string PeakDayDate { get; init; } = "暂无记录";

    [JsonPropertyName("peakDayMinutes")]
    public int PeakDayMinutes { get; init; }

    [JsonPropertyName("peakDayTopGame")]
    public string PeakDayTopGame { get; init; } = "—";

    [JsonPropertyName("peakPeriodKicker")]
    public string PeakPeriodKicker { get; init; } = "最活跃年份";

    [JsonPropertyName("peakPeriodLabel")]
    public string PeakPeriodLabel { get; init; } = "暂无";

    [JsonPropertyName("peakPeriodMinutes")]
    public int PeakPeriodMinutes { get; init; }

    [JsonPropertyName("peakPeriodSub")]
    public string PeakPeriodSub { get; init; } = "—";

    [JsonPropertyName("longestStreakDays")]
    public int LongestStreakDays { get; init; }

    [JsonPropertyName("longestStreakRange")]
    public string LongestStreakRange { get; init; } = "暂无连续记录";
}
