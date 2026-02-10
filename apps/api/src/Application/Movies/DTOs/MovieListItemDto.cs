namespace MovieWiki.Application.Movies.DTOs;

public record MovieListItemDto(
    string Id,
    string Title,
    string? OriginalTitle,
    int? Year,
    int? Runtime,
    string? PosterUrl,
    List<string> Genres,
    double? ExternalRating,
    double? AverageUserRating,
    int ReviewCount
);
