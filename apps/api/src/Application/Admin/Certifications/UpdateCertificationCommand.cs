using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using MovieWiki.Application.Admin.DTOs;
using MovieWiki.Application.Common.Exceptions;
using MovieWiki.Application.Common.Interfaces;

namespace MovieWiki.Application.Admin.Certifications;

public record UpdateCertificationCommand(Guid Id, string System, string Code, string Description, string CountryCode, bool IsActive) : IRequest<CertificationDto>;

public class UpdateCertificationCommandValidator : AbstractValidator<UpdateCertificationCommand>
{
    public UpdateCertificationCommandValidator()
    {
        RuleFor(x => x.Id).NotEmpty();
        RuleFor(x => x.System).NotEmpty().MaximumLength(50);
        RuleFor(x => x.Code).NotEmpty().MaximumLength(20);
        RuleFor(x => x.Description).MaximumLength(500);
        RuleFor(x => x.CountryCode).NotEmpty().MaximumLength(10);
    }
}

public class UpdateCertificationCommandHandler : IRequestHandler<UpdateCertificationCommand, CertificationDto>
{
    private readonly IApplicationDbContext _db;

    public UpdateCertificationCommandHandler(IApplicationDbContext db) => _db = db;

    public async Task<CertificationDto> Handle(UpdateCertificationCommand request, CancellationToken cancellationToken)
    {
        var entity = await _db.Certifications.FirstOrDefaultAsync(c => c.Id == request.Id, cancellationToken)
            ?? throw new NotFoundException("Certification", request.Id);

        if (await _db.Certifications.AnyAsync(c => c.System == request.System && c.Code == request.Code && c.Id != request.Id, cancellationToken))
            throw new ConflictException($"Certification '{request.System}/{request.Code}' already exists.");

        entity.System = request.System;
        entity.Code = request.Code;
        entity.Description = request.Description;
        entity.CountryCode = request.CountryCode;
        entity.IsActive = request.IsActive;
        entity.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync(cancellationToken);

        return new CertificationDto(entity.Id, entity.System, entity.Code, entity.Description, entity.CountryCode, entity.IsActive, entity.CreatedAt, entity.UpdatedAt);
    }
}
