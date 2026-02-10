using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using MovieWiki.Application.Admin.DTOs;
using MovieWiki.Application.Common.Exceptions;
using MovieWiki.Application.Common.Interfaces;
using MovieWiki.Domain.Entities;

namespace MovieWiki.Application.Admin.Certifications;

public record CreateCertificationCommand(string System, string Code, string Description, string CountryCode, bool IsActive) : IRequest<CertificationDto>;

public class CreateCertificationCommandValidator : AbstractValidator<CreateCertificationCommand>
{
    public CreateCertificationCommandValidator()
    {
        RuleFor(x => x.System).NotEmpty().MaximumLength(50);
        RuleFor(x => x.Code).NotEmpty().MaximumLength(20);
        RuleFor(x => x.Description).MaximumLength(500);
        RuleFor(x => x.CountryCode).NotEmpty().MaximumLength(10);
    }
}

public class CreateCertificationCommandHandler : IRequestHandler<CreateCertificationCommand, CertificationDto>
{
    private readonly IApplicationDbContext _db;

    public CreateCertificationCommandHandler(IApplicationDbContext db) => _db = db;

    public async Task<CertificationDto> Handle(CreateCertificationCommand request, CancellationToken cancellationToken)
    {
        if (await _db.Certifications.AnyAsync(c => c.System == request.System && c.Code == request.Code, cancellationToken))
            throw new ConflictException($"Certification '{request.System}/{request.Code}' already exists.");

        var entity = new Certification
        {
            Id = Guid.NewGuid(),
            System = request.System,
            Code = request.Code,
            Description = request.Description,
            CountryCode = request.CountryCode,
            IsActive = request.IsActive,
            CreatedAt = DateTime.UtcNow
        };

        _db.Certifications.Add(entity);
        await _db.SaveChangesAsync(cancellationToken);

        return new CertificationDto(entity.Id, entity.System, entity.Code, entity.Description, entity.CountryCode, entity.IsActive, entity.CreatedAt, entity.UpdatedAt);
    }
}
