using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using MovieWiki.Application.Admin.DTOs;
using MovieWiki.Application.Common.Exceptions;
using MovieWiki.Application.Common.Interfaces;
using MovieWiki.Domain.Entities;

namespace MovieWiki.Application.Admin.ReportReasons;

public record CreateReportReasonCommand(string ReasonCode, string DisplayText, bool IsActive) : IRequest<ReportReasonDto>;

public class CreateReportReasonCommandValidator : AbstractValidator<CreateReportReasonCommand>
{
    public CreateReportReasonCommandValidator()
    {
        RuleFor(x => x.ReasonCode).NotEmpty().MaximumLength(50);
        RuleFor(x => x.DisplayText).NotEmpty().MaximumLength(200);
    }
}

public class CreateReportReasonCommandHandler : IRequestHandler<CreateReportReasonCommand, ReportReasonDto>
{
    private readonly IApplicationDbContext _db;

    public CreateReportReasonCommandHandler(IApplicationDbContext db) => _db = db;

    public async Task<ReportReasonDto> Handle(CreateReportReasonCommand request, CancellationToken cancellationToken)
    {
        if (await _db.ReportReasons.AnyAsync(r => r.ReasonCode == request.ReasonCode, cancellationToken))
            throw new ConflictException($"Report reason with code '{request.ReasonCode}' already exists.");

        var entity = new ReportReason
        {
            Id = Guid.NewGuid(),
            ReasonCode = request.ReasonCode,
            DisplayText = request.DisplayText,
            IsActive = request.IsActive,
            CreatedAt = DateTime.UtcNow
        };

        _db.ReportReasons.Add(entity);
        await _db.SaveChangesAsync(cancellationToken);

        return new ReportReasonDto(entity.Id, entity.ReasonCode, entity.DisplayText, entity.IsActive, entity.CreatedAt, entity.UpdatedAt);
    }
}
