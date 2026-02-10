using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using MovieWiki.Application.Common.Exceptions;
using MovieWiki.Application.Common.Interfaces;
using MovieWiki.Application.Reviews.DTOs;
using MovieWiki.Domain.Entities;
using MovieWiki.Domain.Interfaces;

namespace MovieWiki.Application.Reviews.Commands;

public record CreateReviewCommentCommand(Guid ReviewId, string Body) : IRequest<ReviewCommentDto>;

public class CreateReviewCommentCommandValidator : AbstractValidator<CreateReviewCommentCommand>
{
    public CreateReviewCommentCommandValidator()
    {
        RuleFor(x => x.ReviewId).NotEmpty();
        RuleFor(x => x.Body).NotEmpty().MaximumLength(2000);
    }
}

public class CreateReviewCommentCommandHandler : IRequestHandler<CreateReviewCommentCommand, ReviewCommentDto>
{
    private readonly IApplicationDbContext _db;
    private readonly ICurrentUserService _currentUser;

    public CreateReviewCommentCommandHandler(IApplicationDbContext db, ICurrentUserService currentUser)
    {
        _db = db;
        _currentUser = currentUser;
    }

    public async Task<ReviewCommentDto> Handle(CreateReviewCommentCommand request, CancellationToken cancellationToken)
    {
        var userId = _currentUser.UserId ?? throw new ForbiddenException();

        var reviewExists = await _db.Reviews.AnyAsync(
            r => r.Id == request.ReviewId && !r.IsDeleted, cancellationToken);
        if (!reviewExists)
            throw new NotFoundException("Review", request.ReviewId);

        var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == userId, cancellationToken)
            ?? throw new NotFoundException("User", userId);

        var comment = new ReviewComment
        {
            Id = Guid.NewGuid(),
            ReviewId = request.ReviewId,
            UserId = userId,
            Body = request.Body,
            CreatedAt = DateTime.UtcNow
        };

        _db.ReviewComments.Add(comment);
        await _db.SaveChangesAsync(cancellationToken);

        return new ReviewCommentDto(
            comment.Id, comment.ReviewId, comment.UserId, user.Name,
            comment.Body, comment.CreatedAt, comment.UpdatedAt);
    }
}
