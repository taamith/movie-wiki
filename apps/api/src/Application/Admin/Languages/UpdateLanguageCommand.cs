using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using MovieWiki.Application.Admin.DTOs;
using MovieWiki.Application.Common.Exceptions;
using MovieWiki.Application.Common.Interfaces;

namespace MovieWiki.Application.Admin.Languages;

public record UpdateLanguageCommand(Guid Id, string Name, string Code, bool IsActive, int DisplayOrder) : IRequest<LanguageDto>;

public class UpdateLanguageCommandValidator : AbstractValidator<UpdateLanguageCommand>
{
    public UpdateLanguageCommandValidator()
    {
        RuleFor(x => x.Id).NotEmpty();
        RuleFor(x => x.Name).NotEmpty().MaximumLength(100);
        RuleFor(x => x.Code).NotEmpty().MaximumLength(10);
    }
}

public class UpdateLanguageCommandHandler : IRequestHandler<UpdateLanguageCommand, LanguageDto>
{
    private readonly IApplicationDbContext _db;

    public UpdateLanguageCommandHandler(IApplicationDbContext db) => _db = db;

    public async Task<LanguageDto> Handle(UpdateLanguageCommand request, CancellationToken cancellationToken)
    {
        var entity = await _db.Languages.FirstOrDefaultAsync(l => l.Id == request.Id, cancellationToken)
            ?? throw new NotFoundException("Language", request.Id);

        if (await _db.Languages.AnyAsync(l => l.Code == request.Code && l.Id != request.Id, cancellationToken))
            throw new ConflictException($"Language with code '{request.Code}' already exists.");

        entity.Name = request.Name;
        entity.Code = request.Code;
        entity.IsActive = request.IsActive;
        entity.DisplayOrder = request.DisplayOrder;
        entity.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync(cancellationToken);

        return new LanguageDto(entity.Id, entity.Name, entity.Code, entity.IsActive, entity.DisplayOrder, entity.CreatedAt, entity.UpdatedAt);
    }
}
