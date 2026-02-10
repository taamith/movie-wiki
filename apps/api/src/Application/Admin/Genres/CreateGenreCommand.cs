using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using MovieWiki.Application.Admin.DTOs;
using MovieWiki.Application.Common.Exceptions;
using MovieWiki.Application.Common.Interfaces;
using MovieWiki.Domain.Entities;

namespace MovieWiki.Application.Admin.Genres;

public record CreateGenreCommand(string Name, string Slug, bool IsActive, int DisplayOrder) : IRequest<GenreDto>;

public class CreateGenreCommandValidator : AbstractValidator<CreateGenreCommand>
{
    public CreateGenreCommandValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(100);
        RuleFor(x => x.Slug).NotEmpty().MaximumLength(100)
            .Matches("^[a-z0-9-]+$").WithMessage("Slug must contain only lowercase letters, numbers, and hyphens.");
    }
}

public class CreateGenreCommandHandler : IRequestHandler<CreateGenreCommand, GenreDto>
{
    private readonly IApplicationDbContext _db;

    public CreateGenreCommandHandler(IApplicationDbContext db) => _db = db;

    public async Task<GenreDto> Handle(CreateGenreCommand request, CancellationToken cancellationToken)
    {
        if (await _db.Genres.AnyAsync(g => g.Slug == request.Slug, cancellationToken))
            throw new ConflictException($"Genre with slug '{request.Slug}' already exists.");

        var entity = new Genre
        {
            Id = Guid.NewGuid(),
            Name = request.Name,
            Slug = request.Slug,
            IsActive = request.IsActive,
            DisplayOrder = request.DisplayOrder,
            CreatedAt = DateTime.UtcNow
        };

        _db.Genres.Add(entity);
        await _db.SaveChangesAsync(cancellationToken);

        return new GenreDto(entity.Id, entity.Name, entity.Slug, entity.IsActive, entity.DisplayOrder, entity.CreatedAt, entity.UpdatedAt);
    }
}
