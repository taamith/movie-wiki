using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using MovieWiki.Application.Admin.DTOs;
using MovieWiki.Application.Common.Exceptions;
using MovieWiki.Application.Common.Interfaces;
using MovieWiki.Domain.Entities;

namespace MovieWiki.Application.Admin.Countries;

public record CreateCountryCommand(string Name, string Code, bool IsActive, int DisplayOrder) : IRequest<CountryDto>;

public class CreateCountryCommandValidator : AbstractValidator<CreateCountryCommand>
{
    public CreateCountryCommandValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Code).NotEmpty().MaximumLength(10);
    }
}

public class CreateCountryCommandHandler : IRequestHandler<CreateCountryCommand, CountryDto>
{
    private readonly IApplicationDbContext _db;

    public CreateCountryCommandHandler(IApplicationDbContext db) => _db = db;

    public async Task<CountryDto> Handle(CreateCountryCommand request, CancellationToken cancellationToken)
    {
        if (await _db.Countries.AnyAsync(c => c.Code == request.Code, cancellationToken))
            throw new ConflictException($"Country with code '{request.Code}' already exists.");

        var entity = new Country
        {
            Id = Guid.NewGuid(),
            Name = request.Name,
            Code = request.Code,
            IsActive = request.IsActive,
            DisplayOrder = request.DisplayOrder,
            CreatedAt = DateTime.UtcNow
        };

        _db.Countries.Add(entity);
        await _db.SaveChangesAsync(cancellationToken);

        return new CountryDto(entity.Id, entity.Name, entity.Code, entity.IsActive, entity.DisplayOrder, entity.CreatedAt, entity.UpdatedAt);
    }
}
