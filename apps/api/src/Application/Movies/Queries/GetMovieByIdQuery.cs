using MediatR;
using Microsoft.EntityFrameworkCore;
using MovieWiki.Application.Common.Exceptions;
using MovieWiki.Application.Common.Interfaces;
using MovieWiki.Application.Movies.DTOs;
using MovieWiki.Application.Movies.Helpers;
using MovieWiki.Domain.Interfaces;

namespace MovieWiki.Application.Movies.Queries;

public record GetMovieByIdQuery(string MovieId) : IRequest<MovieDetailDto>;

public class GetMovieByIdQueryHandler : IRequestHandler<GetMovieByIdQuery, MovieDetailDto>
{
    private readonly IApplicationDbContext _db;
    private readonly IMovieMetadataProvider _provider;

    public GetMovieByIdQueryHandler(IApplicationDbContext db, IMovieMetadataProvider provider)
    {
        _db = db;
        _provider = provider;
    }

    public async Task<MovieDetailDto> Handle(GetMovieByIdQuery request, CancellationToken cancellationToken)
    {
        // Try cache first
        var cached = await _db.CachedMovies.FindAsync(new object[] { request.MovieId }, cancellationToken);

        if (cached == null || cached.ExpiresAt < DateTime.UtcNow)
        {
            var fromProvider = await _provider.GetMovieByIdAsync(request.MovieId, cancellationToken)
                ?? throw new NotFoundException("Movie", request.MovieId);

            if (cached == null)
            {
                _db.CachedMovies.Add(fromProvider);
                cached = fromProvider;
            }
            else
            {
                cached.Title = fromProvider.Title;
                cached.OriginalTitle = fromProvider.OriginalTitle;
                cached.Year = fromProvider.Year;
                cached.Runtime = fromProvider.Runtime;
                cached.Synopsis = fromProvider.Synopsis;
                cached.PosterUrl = fromProvider.PosterUrl;
                cached.BackdropUrl = fromProvider.BackdropUrl;
                cached.TrailerUrl = fromProvider.TrailerUrl;
                cached.GenresJson = fromProvider.GenresJson;
                cached.LanguagesJson = fromProvider.LanguagesJson;
                cached.CountryCode = fromProvider.CountryCode;
                cached.CertificationCode = fromProvider.CertificationCode;
                cached.KeywordsJson = fromProvider.KeywordsJson;
                cached.CastJson = fromProvider.CastJson;
                cached.CrewJson = fromProvider.CrewJson;
                cached.ExternalRating = fromProvider.ExternalRating;
                cached.CachedAt = DateTime.UtcNow;
                cached.ExpiresAt = DateTime.UtcNow.AddDays(7);
            }
            await _db.SaveChangesAsync(cancellationToken);
        }

        // Get review stats
        var stats = await _db.Reviews
            .Where(r => r.MovieId == request.MovieId && !r.IsDeleted)
            .GroupBy(r => r.MovieId)
            .Select(g => new { Avg = g.Average(r => (double)r.Rating), Count = g.Count() })
            .FirstOrDefaultAsync(cancellationToken);

        return MovieMapper.ToDetail(cached, stats?.Avg, stats?.Count ?? 0);
    }
}
