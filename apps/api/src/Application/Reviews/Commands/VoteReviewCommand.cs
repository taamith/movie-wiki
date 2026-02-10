using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using MovieWiki.Application.Common.Exceptions;
using MovieWiki.Application.Common.Interfaces;
using MovieWiki.Domain.Entities;
using MovieWiki.Domain.Interfaces;

namespace MovieWiki.Application.Reviews.Commands;

public record VoteReviewResult(Guid ReviewId, int? UserVoteValue, int HelpfulCount, int UnhelpfulCount);

public record VoteReviewCommand(Guid ReviewId, int Value) : IRequest<VoteReviewResult>;

public class VoteReviewCommandValidator : AbstractValidator<VoteReviewCommand>
{
    public VoteReviewCommandValidator()
    {
        RuleFor(x => x.ReviewId).NotEmpty();
        RuleFor(x => x.Value).Must(v => v == 1 || v == -1)
            .WithMessage("Value must be 1 (helpful) or -1 (unhelpful).");
    }
}

public class VoteReviewCommandHandler : IRequestHandler<VoteReviewCommand, VoteReviewResult>
{
    private readonly IApplicationDbContext _db;
    private readonly ICurrentUserService _currentUser;

    public VoteReviewCommandHandler(IApplicationDbContext db, ICurrentUserService currentUser)
    {
        _db = db;
        _currentUser = currentUser;
    }

    public async Task<VoteReviewResult> Handle(VoteReviewCommand request, CancellationToken cancellationToken)
    {
        var userId = _currentUser.UserId ?? throw new ForbiddenException();

        var review = await _db.Reviews
            .FirstOrDefaultAsync(r => r.Id == request.ReviewId && !r.IsDeleted, cancellationToken)
            ?? throw new NotFoundException("Review", request.ReviewId);

        if (review.UserId == userId)
            throw new ForbiddenException("You cannot vote on your own review.");

        var existingVote = await _db.ReviewVotes
            .FirstOrDefaultAsync(v => v.ReviewId == request.ReviewId && v.UserId == userId, cancellationToken);

        if (existingVote != null)
        {
            if (existingVote.Value == request.Value)
            {
                // Same vote again => toggle off
                _db.ReviewVotes.Remove(existingVote);
                if (request.Value == 1) review.HelpfulCount--;
                else review.UnhelpfulCount--;
            }
            else
            {
                // Switch vote direction
                if (existingVote.Value == 1) { review.HelpfulCount--; review.UnhelpfulCount++; }
                else { review.UnhelpfulCount--; review.HelpfulCount++; }
                existingVote.Value = request.Value;
            }
        }
        else
        {
            // New vote
            _db.ReviewVotes.Add(new ReviewVote
            {
                Id = Guid.NewGuid(),
                ReviewId = request.ReviewId,
                UserId = userId,
                Value = request.Value,
                CreatedAt = DateTime.UtcNow
            });
            if (request.Value == 1) review.HelpfulCount++;
            else review.UnhelpfulCount++;
        }

        await _db.SaveChangesAsync(cancellationToken);

        var currentVote = await _db.ReviewVotes
            .FirstOrDefaultAsync(v => v.ReviewId == request.ReviewId && v.UserId == userId, cancellationToken);

        return new VoteReviewResult(review.Id, currentVote?.Value, review.HelpfulCount, review.UnhelpfulCount);
    }
}
