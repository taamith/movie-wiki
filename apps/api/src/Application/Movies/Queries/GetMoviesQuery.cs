using MediatR;
using Microsoft.EntityFrameworkCore;
using MovieWiki.Application.Common.Interfaces;
using MovieWiki.Application.Movies.DTOs;
using MovieWiki.Application.Movies.Helpers;
using MovieWiki.Domain.Interfaces;

namespace MovieWiki.Application.Movies.Queries;

public record GetMoviesQuery(
    string? Search,
    string? Genre,
    string? Language,
    string? Country,
    string? Certification,
    int? YearFrom,
    int? YearTo,
    string Sort = "popular",
    int Page = 1,
    int PageSize = 20
) : IRequest<MoviesPagedResult>;

public record MoviesPagedResult(
    List<MovieListItemDto> Items,
    int Page,
    int PageSize,
    int TotalCount,
    int TotalPages
);

public class GetMoviesQueryHandler : IRequestHandler<GetMoviesQuery, MoviesPagedResult>
{
    private readonly IApplicationDbContext _db;
    private readonly IMovieMetadataProvider _provider;

    public GetMoviesQueryHandler(IApplicationDbContext db, IMovieMetadataProvider provider)
    {
        _db = db;
        _provider = provider;
    }

    public async Task<MoviesPagedResult> Handle(GetMoviesQuery request, CancellationToken cancellationToken)
    {
        IReadOnlyList<Domain.Entities.CachedMovie> movies;

        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            movies = await _provider.SearchMoviesAsync(request.Search, request.Page, cancellationToken);
        }
        else
        {
            movies = await _provider.DiscoverMoviesAsync(
                request.Genre, request.Language, request.Country,
                request.YearFrom, request.YearTo, request.Sort,
                request.Page, cancellationToken);
        }

        // Cache them in DB
        foreach (var movie in movies)
        {
            var existing = await _db.CachedMovies.FindAsync(new object[] { movie.Id }, cancellationToken);
            if (existing == null)
            {
                _db.CachedMovies.Add(movie);
            }
            else if (existing.ExpiresAt < DateTime.UtcNow)
            {
                existing.Title = movie.Title;
                existing.OriginalTitle = movie.OriginalTitle;
                existing.Year = movie.Year;
                existing.Runtime = movie.Runtime;
                existing.Synopsis = movie.Synopsis;
                existing.PosterUrl = movie.PosterUrl;
                existing.BackdropUrl = movie.BackdropUrl;
                existing.TrailerUrl = movie.TrailerUrl;
                existing.GenresJson = movie.GenresJson;
                existing.LanguagesJson = movie.LanguagesJson;
                existing.CountryCode = movie.CountryCode;
                existing.CertificationCode = movie.CertificationCode;
                existing.KeywordsJson = movie.KeywordsJson;
                existing.CastJson = movie.CastJson;
                existing.CrewJson = movie.CrewJson;
                existing.ExternalRating = movie.ExternalRating;
                existing.CachedAt = DateTime.UtcNow;
                existing.ExpiresAt = DateTime.UtcNow.AddDays(7);
            }
        }
        await _db.SaveChangesAsync(cancellationToken);

        // Enrich with user review stats
        var movieIds = movies.Select(m => m.Id).ToList();
        var reviewStats = await _db.Reviews
            .Where(r => movieIds.Contains(r.MovieId) && !r.IsDeleted)
            .GroupBy(r => r.MovieId)
            .Select(g => new { MovieId = g.Key, Avg = g.Average(r => (double)r.Rating), Count = g.Count() })
            .ToDictionaryAsync(x => x.MovieId, cancellationToken);

        var items = movies.Select(m =>
        {
            reviewStats.TryGetValue(m.Id, out var stats);
            return MovieMapper.ToListItem(m, stats?.Avg, stats?.Count ?? 0);
        }).ToList();

        // Sort by user ratings if requested
        if (request.Sort == "rating")
            items = items.OrderByDescending(i => i.AverageUserRating ?? i.ExternalRating ?? 0).ToList();
        else if (request.Sort == "newest")
            items = items.OrderByDescending(i => i.Year ?? 0).ToList();
        else if (request.Sort == "reviewed")
            items = items.OrderByDescending(i => i.ReviewCount).ToList();

        return new MoviesPagedResult(items, request.Page, request.PageSize, items.Count, 1);
    }
}
