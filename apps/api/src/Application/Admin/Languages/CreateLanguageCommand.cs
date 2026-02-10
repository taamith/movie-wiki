using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using MovieWiki.Application.Admin.DTOs;
using MovieWiki.Application.Common.Exceptions;
using MovieWiki.Application.Common.Interfaces;
using MovieWiki.Domain.Entities;

namespace MovieWiki.Application.Admin.Languages;

public record CreateLanguageCommand(string Name, string Code, bool IsActive, int DisplayOrder) : IRequest<LanguageDto>;

public class CreateLanguageCommandValidator : AbstractValidator<CreateLanguageCommand>
{
    public CreateLanguageCommandValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(100);
        RuleFor(x => x.Code).NotEmpty().MaximumLength(10);
    }
}

public class CreateLanguageCommandHandler : IRequestHandler<CreateLanguageCommand, LanguageDto>
{
    private readonly IApplicationDbContext _db;

    public CreateLanguageCommandHandler(IApplicationDbContext db) => _db = db;

    public async Task<LanguageDto> Handle(CreateLanguageCommand request, CancellationToken cancellationToken)
    {
        if (await _db.Languages.AnyAsync(l => l.Code == request.Code, cancellationToken))
            throw new ConflictException($"Language with code '{request.Code}' already exists.");

        var entity = new Language
        {
            Id = Guid.NewGuid(),
            Name = request.Name,
            Code = request.Code,
            IsActive = request.IsActive,
            DisplayOrder = request.DisplayOrder,
            CreatedAt = DateTime.UtcNow
        };

        _db.Languages.Add(entity);
        await _db.SaveChangesAsync(cancellationToken);

        return new LanguageDto(entity.Id, entity.Name, entity.Code, entity.IsActive, entity.DisplayOrder, entity.CreatedAt, entity.UpdatedAt);
    }
}
