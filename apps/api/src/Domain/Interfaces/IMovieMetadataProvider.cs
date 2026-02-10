using MovieWiki.Domain.Entities;

namespace MovieWiki.Domain.Interfaces;

public interface IMovieMetadataProvider
{
    Task<CachedMovie?> GetMovieByIdAsync(string movieId, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<CachedMovie>> SearchMoviesAsync(string query, int page = 1, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<CachedMovie>> DiscoverMoviesAsync(
        string? genre = null,
        string? language = null,
        string? country = null,
        int? yearFrom = null,
        int? yearTo = null,
        string sort = "popular",
        int page = 1,
        CancellationToken cancellationToken = default);
    Task<IReadOnlyList<CachedMovie>> GetSimilarMoviesAsync(string movieId, CancellationToken cancellationToken = default);
}
