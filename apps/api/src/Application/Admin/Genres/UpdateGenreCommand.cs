using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using MovieWiki.Application.Admin.DTOs;
using MovieWiki.Application.Common.Exceptions;
using MovieWiki.Application.Common.Interfaces;

namespace MovieWiki.Application.Admin.Genres;

public record UpdateGenreCommand(Guid Id, string Name, string Slug, bool IsActive, int DisplayOrder) : IRequest<GenreDto>;

public class UpdateGenreCommandValidator : AbstractValidator<UpdateGenreCommand>
{
    public UpdateGenreCommandValidator()
    {
        RuleFor(x => x.Id).NotEmpty();
        RuleFor(x => x.Name).NotEmpty().MaximumLength(100);
        RuleFor(x => x.Slug).NotEmpty().MaximumLength(100)
            .Matches("^[a-z0-9-]+$").WithMessage("Slug must contain only lowercase letters, numbers, and hyphens.");
    }
}

public class UpdateGenreCommandHandler : IRequestHandler<UpdateGenreCommand, GenreDto>
{
    private readonly IApplicationDbContext _db;

    public UpdateGenreCommandHandler(IApplicationDbContext db) => _db = db;

    public async Task<GenreDto> Handle(UpdateGenreCommand request, CancellationToken cancellationToken)
    {
        var entity = await _db.Genres.FirstOrDefaultAsync(g => g.Id == request.Id, cancellationToken)
            ?? throw new NotFoundException("Genre", request.Id);

        if (await _db.Genres.AnyAsync(g => g.Slug == request.Slug && g.Id != request.Id, cancellationToken))
            throw new ConflictException($"Genre with slug '{request.Slug}' already exists.");

        entity.Name = request.Name;
        entity.Slug = request.Slug;
        entity.IsActive = request.IsActive;
        entity.DisplayOrder = request.DisplayOrder;
        entity.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync(cancellationToken);

        return new GenreDto(entity.Id, entity.Name, entity.Slug, entity.IsActive, entity.DisplayOrder, entity.CreatedAt, entity.UpdatedAt);
    }
}
