using System.Text.Json;
using MovieWiki.Application.Movies.DTOs;
using MovieWiki.Domain.Entities;

namespace MovieWiki.Application.Movies.Helpers;

public static class MovieMapper
{
    private static readonly JsonSerializerOptions JsonOpts = new() { PropertyNameCaseInsensitive = true };

    public static List<string> ParseJsonList(string? json)
    {
        if (string.IsNullOrWhiteSpace(json)) return new List<string>();
        try { return JsonSerializer.Deserialize<List<string>>(json, JsonOpts) ?? new List<string>(); }
        catch { return new List<string>(); }
    }

    public static List<CastMemberDto> ParseCast(string? json)
    {
        if (string.IsNullOrWhiteSpace(json)) return new List<CastMemberDto>();
        try { return JsonSerializer.Deserialize<List<CastMemberDto>>(json, JsonOpts) ?? new List<CastMemberDto>(); }
        catch { return new List<CastMemberDto>(); }
    }

    public static List<CrewMemberDto> ParseCrew(string? json)
    {
        if (string.IsNullOrWhiteSpace(json)) return new List<CrewMemberDto>();
        try { return JsonSerializer.Deserialize<List<CrewMemberDto>>(json, JsonOpts) ?? new List<CrewMemberDto>(); }
        catch { return new List<CrewMemberDto>(); }
    }

    public static MovieListItemDto ToListItem(CachedMovie m, double? avgRating, int reviewCount)
    {
        return new MovieListItemDto(
            m.Id, m.Title, m.OriginalTitle, m.Year, m.Runtime,
            m.PosterUrl, ParseJsonList(m.GenresJson),
            m.ExternalRating, avgRating, reviewCount
        );
    }

    public static MovieDetailDto ToDetail(CachedMovie m, double? avgRating, int reviewCount)
    {
        return new MovieDetailDto(
            m.Id, m.Title, m.OriginalTitle, m.Year, m.Runtime,
            m.Synopsis, m.PosterUrl, m.BackdropUrl, m.TrailerUrl,
            ParseJsonList(m.GenresJson), ParseJsonList(m.LanguagesJson),
            m.CountryCode, m.CertificationCode,
            ParseJsonList(m.KeywordsJson),
            ParseCast(m.CastJson), ParseCrew(m.CrewJson),
            m.ExternalRating, avgRating, reviewCount
        );
    }
}
