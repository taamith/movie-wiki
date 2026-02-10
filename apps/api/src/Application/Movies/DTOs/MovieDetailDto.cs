namespace MovieWiki.Application.Movies.DTOs;

public record MovieDetailDto(
    string Id,
    string Title,
    string? OriginalTitle,
    int? Year,
    int? Runtime,
    string? Synopsis,
    string? PosterUrl,
    string? BackdropUrl,
    string? TrailerUrl,
    List<string> Genres,
    List<string> Languages,
    string? CountryCode,
    string? CertificationCode,
    List<string> Keywords,
    List<CastMemberDto> Cast,
    List<CrewMemberDto> Crew,
    double? ExternalRating,
    double? AverageUserRating,
    int ReviewCount
);

public record CastMemberDto(string Name, string Character);
public record CrewMemberDto(string Name, string Job);
