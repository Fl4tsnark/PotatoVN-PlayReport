using System.Globalization;
using GalgameManager.Enums;
using GalgameManager.Models;
using GalgameManager.WinApp.Base.Contracts;
using GalgameManager.WinApp.Base.Helpers;
using PotatoVN.PlayReport.Models;

namespace PotatoVN.PlayReport.Services;

public static class HostGameExtractor
{
    private static readonly string[] DateFormats =
    {
        "yyyy/M/d",
        "yyyy/MM/dd",
        "yyyy-M-d",
        "yyyy-MM-dd",
        "yyyy.M.d",
        "yyyy.MM.dd"
    };

    public static List<RawGameSnapshot> ExtractFromHost(IPotatoVnApi hostApi)
    {
        List<Galgame> games;
        try
        {
            games = hostApi.GetAllGames() ?? new List<Galgame>();
        }
        catch
        {
            return new List<RawGameSnapshot>();
        }

        var result = new List<RawGameSnapshot>(games.Count);
        foreach (var g in games)
        {
            if (g is null) continue;
            result.Add(MapGalgame(g));
        }
        return result;
    }

    public static RawGameSnapshot MapGalgame(Galgame g)
    {
        string name = CleanText(g.Name?.Value);
        string cnName = CleanText(g.ChineseName?.Value);
        if (string.IsNullOrEmpty(cnName)) cnName = CleanText(g.CnName);
        string origName = CleanText(g.OriginalName?.Value);

        if (string.IsNullOrEmpty(name))
        {
            name = !string.IsNullOrEmpty(cnName) ? cnName : (!string.IsNullOrEmpty(origName) ? origName : "未命名作品");
        }

        string developer = CleanDeveloper(g.Developer?.Value);
        string? coverPath = CleanLocalImagePath(g.ImagePath?.Value);
        string? headerPath = CleanLocalImagePath(g.HeaderImagePath?.Value);

        var tags = new List<string>();
        var rawTags = g.Tags?.Value;
        if (rawTags is not null)
        {
            foreach (var t in rawTags)
            {
                string ct = CleanText(t);
                if (!string.IsNullOrEmpty(ct))
                {
                    tags.Add(ct);
                }
            }
        }

        var daily = new Dictionary<DateOnly, int>();
        if (g.PlayedTime is not null)
        {
            foreach (var kv in g.PlayedTime)
            {
                if (kv.Value <= 0 || string.IsNullOrWhiteSpace(kv.Key)) continue;
                if (TryParsePlayDate(kv.Key, out var date))
                {
                    daily[date] = daily.GetValueOrDefault(date) + kv.Value;
                }
            }
        }

        DateTime? addTime = NormalizeValidDate(g.AddTime);
        DateTime? releaseDate = g.ReleaseDate is not null ? NormalizeValidDate(g.ReleaseDate.Value) : null;

        int playTypeCode = g.PlayType switch
        {
            PlayType.Playing => 1,
            PlayType.Played => 2,
            PlayType.Shelved => 3,
            PlayType.Abandoned => 4,
            PlayType.WantToPlay => 5,
            _ => 0
        };

        float publicRating = g.Rating?.Value ?? 0f;
        if (float.IsNaN(publicRating) || float.IsInfinity(publicRating) || publicRating < 0f)
        {
            publicRating = 0f;
        }

        Guid uuid = g.Uuid != Guid.Empty ? g.Uuid : DeterministicGuid(name);

        return new RawGameSnapshot
        {
            Uuid = uuid,
            Name = name,
            ChineseName = cnName,
            OriginalName = origName,
            Developer = developer,
            CoverImagePath = coverPath,
            HeaderImagePath = headerPath,
            PlayTypeCode = playTypeCode,
            MyRate = Math.Max(0, g.MyRate),
            PublicRating = publicRating,
            AddTime = addTime,
            ReleaseDate = releaseDate,
            TotalPlayTimeMinutes = Math.Max(0, g.TotalPlayTime),
            PlayCount = Math.Max(0, g.PlayCount),
            Tags = tags,
            DailyMinutes = daily
        };
    }

    public static bool TryParsePlayDate(string raw, out DateOnly date)
    {
        date = default;
        if (string.IsNullOrWhiteSpace(raw)) return false;
        string trimmed = raw.Trim();

        if (DateOnly.TryParseExact(trimmed, DateFormats, CultureInfo.InvariantCulture, DateTimeStyles.None, out date))
        {
            return date.Year is >= 2000 and <= 2100;
        }

        if (DateTime.TryParse(trimmed, CultureInfo.InvariantCulture, DateTimeStyles.AllowWhiteSpaces, out var dt) ||
            DateTime.TryParse(trimmed, CultureInfo.CurrentCulture, DateTimeStyles.AllowWhiteSpaces, out dt))
        {
            if (dt.Year is >= 2000 and <= 2100)
            {
                date = DateOnly.FromDateTime(dt);
                return true;
            }
        }

        try
        {
            var guessed = Utils.TryParseDateGuessCulture(trimmed);
            if (guessed.Year is >= 2000 and <= 2100)
            {
                date = DateOnly.FromDateTime(guessed);
                return true;
            }
        }
        catch
        {
            // Ignore host helper parse failure
        }

        return false;
    }

    private static DateTime? NormalizeValidDate(DateTime dt)
    {
        if (dt == DateTime.MinValue || dt.Year < 1980 || dt.Year > 2100) return null;
        return dt.Kind == DateTimeKind.Utc ? dt.ToLocalTime() : dt;
    }

    private static string CleanText(string? s)
    {
        if (string.IsNullOrWhiteSpace(s)) return string.Empty;
        string trimmed = s.Trim();
        if (string.Equals(trimmed, Galgame.DefaultString, StringComparison.Ordinal)) return string.Empty;
        return trimmed;
    }

    private static string CleanDeveloper(string? s)
    {
        string cleaned = CleanText(s);
        return string.Equals(cleaned, "未知", StringComparison.Ordinal) ? string.Empty : cleaned;
    }

    private static string? CleanLocalImagePath(string? path)
    {
        if (string.IsNullOrWhiteSpace(path)) return null;
        string trimmed = path.Trim().Trim('"');
        if (string.IsNullOrWhiteSpace(trimmed)) return null;
        if (trimmed.StartsWith("ms-appx:", StringComparison.OrdinalIgnoreCase)) return null;
        if (string.Equals(trimmed, Galgame.DefaultImagePath, StringComparison.OrdinalIgnoreCase)) return null;

        try
        {
            if (trimmed.StartsWith("file://", StringComparison.OrdinalIgnoreCase) &&
                Uri.TryCreate(trimmed, UriKind.Absolute, out var fileUri) &&
                fileUri.IsFile)
            {
                trimmed = fileUri.LocalPath;
            }

            if (File.Exists(trimmed)) return trimmed;

            if (trimmed.Contains('%'))
            {
                string unescaped = Uri.UnescapeDataString(trimmed);
                if (!string.Equals(unescaped, trimmed, StringComparison.Ordinal) && File.Exists(unescaped))
                {
                    return unescaped;
                }
            }

            return null;
        }
        catch
        {
            return null;
        }
    }

    private static Guid DeterministicGuid(string seed)
    {
        byte[] bytes = System.Security.Cryptography.MD5.HashData(System.Text.Encoding.UTF8.GetBytes("PotatoVN.PlayReport:" + seed));
        return new Guid(bytes);
    }
}
