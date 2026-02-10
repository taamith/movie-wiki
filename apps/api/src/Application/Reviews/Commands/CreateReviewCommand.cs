using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using MovieWiki.Application.Common.Exceptions;
using MovieWiki.Application.Common.Interfaces;
using MovieWiki.Application.Movies.DTOs;
using MovieWiki.Domain.Entities;
using MovieWiki.Domain.Interfaces;

namespace MovieWiki.Application.Reviews.Commands;

public record CreateReviewCommand(
    string MovieId,
    int Rating,
    string Title,
    string Body,
    bool ContainsSpoilers
) : IRequest<MovieReviewDto>;

public class CreateReviewCommandValidator : AbstractValidator<CreateReviewCommand>
{
    public CreateReviewCommandValidator()
    {
        RuleFor(x => x.MovieId).NotEmpty();
        RuleFor(x => x.Rating).InclusiveBetween(1, 10);
        RuleFor(x => x.Title).NotEmpty().MaximumLength(300);
        RuleFor(x => x.Body).NotEmpty().MaximumLength(10000);
    }
}

public class CreateReviewCommandHandler : IRequestHandler<CreateReviewCommand, MovieReviewDto>
{
    private readonly IApplicationDbContext _db;
    private readonly ICurrentUserService _currentUser;

    public CreateReviewCommandHandler(IApplicationDbContext db, ICurrentUserService currentUser)
    {
        _db = db;
        _currentUser = currentUser;
    }

    public async Task<MovieReviewDto> Handle(CreateReviewCommand request, CancellationToken cancellationToken)
    {
        var userId = _currentUser.UserId
            ?? throw new ForbiddenException();

        var exists = await _db.Reviews.AnyAsync(
            r => r.MovieId == request.MovieId && r.UserId == userId && !r.IsDeleted, cancellationToken);
        if (exists)
            throw new ConflictException("You have already reviewed this movie.");

        var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == userId, cancellationToken)
            ?? throw new NotFoundException("User", userId);

        var review = new Review
        {
            Id = Guid.NewGuid(),
            MovieId = request.MovieId,
            UserId = userId,
            Rating = request.Rating,
            Title = request.Title,
            Body = request.Body,
            ContainsSpoilers = request.ContainsSpoilers,
            CreatedAt = DateTime.UtcNow
        };

        _db.Reviews.Add(review);
        await _db.SaveChangesAsync(cancellationToken);

        return new MovieReviewDto(
            review.Id, review.MovieId, review.UserId, user.Name,
            review.Rating, review.Title, review.Body, review.ContainsSpoilers,
            0, 0, 0, null,
            review.CreatedAt, review.UpdatedAt);
    }
}
