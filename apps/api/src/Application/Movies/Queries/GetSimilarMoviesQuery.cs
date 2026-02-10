using MediatR;
using Microsoft.EntityFrameworkCore;
using MovieWiki.Application.Common.Interfaces;
using MovieWiki.Application.Movies.DTOs;
using MovieWiki.Application.Movies.Helpers;
using MovieWiki.Domain.Interfaces;

namespace MovieWiki.Application.Movies.Queries;

public record GetSimilarMoviesQuery(string MovieId) : IRequest<List<MovieListItemDto>>;

public class GetSimilarMoviesQueryHandler : IRequestHandler<GetSimilarMoviesQuery, List<MovieListItemDto>>
{
    private readonly IApplicationDbContext _db;
    private readonly IMovieMetadataProvider _provider;

    public GetSimilarMoviesQueryHandler(IApplicationDbContext db, IMovieMetadataProvider provider)
    {
        _db = db;
        _provider = provider;
    }

    public async Task<List<MovieListItemDto>> Handle(GetSimilarMoviesQuery request, CancellationToken cancellationToken)
    {
        var movies = await _provider.GetSimilarMoviesAsync(request.MovieId, cancellationToken);

        var movieIds = movies.Select(m => m.Id).ToList();
        var reviewStats = await _db.Reviews
            .Where(r => movieIds.Contains(r.MovieId) && !r.IsDeleted)
            .GroupBy(r => r.MovieId)
            .Select(g => new { MovieId = g.Key, Avg = g.Average(r => (double)r.Rating), Count = g.Count() })
            .ToDictionaryAsync(x => x.MovieId, cancellationToken);

        return movies.Select(m =>
        {
            reviewStats.TryGetValue(m.Id, out var stats);
            return MovieMapper.ToListItem(m, stats?.Avg, stats?.Count ?? 0);
        }).ToList();
    }
}
