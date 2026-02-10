using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using MovieWiki.Application.Admin.DTOs;
using MovieWiki.Application.Common.Exceptions;
using MovieWiki.Application.Common.Interfaces;

namespace MovieWiki.Application.Admin.Countries;

public record UpdateCountryCommand(Guid Id, string Name, string Code, bool IsActive, int DisplayOrder) : IRequest<CountryDto>;

public class UpdateCountryCommandValidator : AbstractValidator<UpdateCountryCommand>
{
    public UpdateCountryCommandValidator()
    {
        RuleFor(x => x.Id).NotEmpty();
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Code).NotEmpty().MaximumLength(10);
    }
}

public class UpdateCountryCommandHandler : IRequestHandler<UpdateCountryCommand, CountryDto>
{
    private readonly IApplicationDbContext _db;

    public UpdateCountryCommandHandler(IApplicationDbContext db) => _db = db;

    public async Task<CountryDto> Handle(UpdateCountryCommand request, CancellationToken cancellationToken)
    {
        var entity = await _db.Countries.FirstOrDefaultAsync(c => c.Id == request.Id, cancellationToken)
            ?? throw new NotFoundException("Country", request.Id);

        if (await _db.Countries.AnyAsync(c => c.Code == request.Code && c.Id != request.Id, cancellationToken))
            throw new ConflictException($"Country with code '{request.Code}' already exists.");

        entity.Name = request.Name;
        entity.Code = request.Code;
        entity.IsActive = request.IsActive;
        entity.DisplayOrder = request.DisplayOrder;
        entity.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync(cancellationToken);

        return new CountryDto(entity.Id, entity.Name, entity.Code, entity.IsActive, entity.DisplayOrder, entity.CreatedAt, entity.UpdatedAt);
    }
}
