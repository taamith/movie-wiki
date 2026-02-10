using MediatR;
using Microsoft.EntityFrameworkCore;
using MovieWiki.Application.Common.Interfaces;
using MovieWiki.Application.Common.Models;
using MovieWiki.Application.Reviews.DTOs;

namespace MovieWiki.Application.Reviews.Queries;

public record GetReviewCommentsQuery(Guid ReviewId, int Page = 1, int PageSize = 20)
    : IRequest<PaginatedList<ReviewCommentDto>>;

public class GetReviewCommentsQueryHandler
    : IRequestHandler<GetReviewCommentsQuery, PaginatedList<ReviewCommentDto>>
{
    private readonly IApplicationDbContext _db;

    public GetReviewCommentsQueryHandler(IApplicationDbContext db) => _db = db;

    public async Task<PaginatedList<ReviewCommentDto>> Handle(
        GetReviewCommentsQuery request, CancellationToken cancellationToken)
    {
        var query = _db.ReviewComments
            .Include(c => c.User)
            .Where(c => c.ReviewId == request.ReviewId && !c.IsDeleted)
            .OrderBy(c => c.CreatedAt)
            .Select(c => new ReviewCommentDto(
                c.Id, c.ReviewId, c.UserId, c.User.Name,
                c.Body, c.CreatedAt, c.UpdatedAt));

        return await PaginatedList<ReviewCommentDto>.CreateAsync(
            query, request.Page, request.PageSize, cancellationToken);
    }
}
