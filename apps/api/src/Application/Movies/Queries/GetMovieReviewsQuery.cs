using MediatR;
using Microsoft.EntityFrameworkCore;
using MovieWiki.Application.Common.Interfaces;
using MovieWiki.Application.Common.Models;
using MovieWiki.Application.Movies.DTOs;
using MovieWiki.Domain.Interfaces;

namespace MovieWiki.Application.Movies.Queries;

public record GetMovieReviewsQuery(string MovieId, string Sort = "newest", int Page = 1, int PageSize = 10) : IRequest<PaginatedList<MovieReviewDto>>;

public class GetMovieReviewsQueryHandler : IRequestHandler<GetMovieReviewsQuery, PaginatedList<MovieReviewDto>>
{
    private readonly IApplicationDbContext _db;
    private readonly ICurrentUserService _currentUser;

    public GetMovieReviewsQueryHandler(IApplicationDbContext db, ICurrentUserService currentUser)
    {
        _db = db;
        _currentUser = currentUser;
    }

    public async Task<PaginatedList<MovieReviewDto>> Handle(GetMovieReviewsQuery request, CancellationToken cancellationToken)
    {
        var userId = _currentUser.UserId;

        var query = _db.Reviews
            .Include(r => r.User)
            .Where(r => r.MovieId == request.MovieId && !r.IsDeleted);

        query = request.Sort switch
        {
            "helpful" => query.OrderByDescending(r => r.HelpfulCount),
            "rating_high" => query.OrderByDescending(r => r.Rating),
            "rating_low" => query.OrderBy(r => r.Rating),
            _ => query.OrderByDescending(r => r.CreatedAt),
        };

        var projected = query.Select(r => new MovieReviewDto(
            r.Id, r.MovieId, r.UserId, r.User.Name,
            r.Rating, r.Title, r.Body, r.ContainsSpoilers,
            r.HelpfulCount, r.UnhelpfulCount,
            r.Comments.Count(c => !c.IsDeleted),
            userId.HasValue
                ? r.Votes.Where(v => v.UserId == userId.Value).Select(v => (int?)v.Value).FirstOrDefault()
                : null,
            r.CreatedAt, r.UpdatedAt
        ));

        return await PaginatedList<MovieReviewDto>.CreateAsync(projected, request.Page, request.PageSize, cancellationToken);
    }
}
