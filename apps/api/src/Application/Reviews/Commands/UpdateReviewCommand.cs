using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using MovieWiki.Application.Common.Exceptions;
using MovieWiki.Application.Common.Interfaces;
using MovieWiki.Application.Movies.DTOs;
using MovieWiki.Domain.Interfaces;

namespace MovieWiki.Application.Reviews.Commands;

public record UpdateReviewCommand(
    Guid ReviewId,
    int Rating,
    string Title,
    string Body,
    bool ContainsSpoilers
) : IRequest<MovieReviewDto>;

public class UpdateReviewCommandValidator : AbstractValidator<UpdateReviewCommand>
{
    public UpdateReviewCommandValidator()
    {
        RuleFor(x => x.ReviewId).NotEmpty();
        RuleFor(x => x.Rating).InclusiveBetween(1, 10);
        RuleFor(x => x.Title).NotEmpty().MaximumLength(300);
        RuleFor(x => x.Body).NotEmpty().MaximumLength(10000);
    }
}

public class UpdateReviewCommandHandler : IRequestHandler<UpdateReviewCommand, MovieReviewDto>
{
    private readonly IApplicationDbContext _db;
    private readonly ICurrentUserService _currentUser;

    public UpdateReviewCommandHandler(IApplicationDbContext db, ICurrentUserService currentUser)
    {
        _db = db;
        _currentUser = currentUser;
    }

    public async Task<MovieReviewDto> Handle(UpdateReviewCommand request, CancellationToken cancellationToken)
    {
        var userId = _currentUser.UserId ?? throw new ForbiddenException();

        var review = await _db.Reviews
            .Include(r => r.User)
            .FirstOrDefaultAsync(r => r.Id == request.ReviewId && !r.IsDeleted, cancellationToken)
            ?? throw new NotFoundException("Review", request.ReviewId);

        if (review.UserId != userId)
            throw new ForbiddenException("You can only edit your own reviews.");

        review.Rating = request.Rating;
        review.Title = request.Title;
        review.Body = request.Body;
        review.ContainsSpoilers = request.ContainsSpoilers;
        review.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync(cancellationToken);

        var commentsCount = await _db.ReviewComments.CountAsync(c => c.ReviewId == review.Id && !c.IsDeleted, cancellationToken);

        return new MovieReviewDto(
            review.Id, review.MovieId, review.UserId, review.User.Name,
            review.Rating, review.Title, review.Body, review.ContainsSpoilers,
            review.HelpfulCount, review.UnhelpfulCount,
            commentsCount, null,
            review.CreatedAt, review.UpdatedAt);
    }
}
