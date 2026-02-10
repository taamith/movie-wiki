using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using MovieWiki.Application.Admin.DTOs;
using MovieWiki.Application.Common.Exceptions;
using MovieWiki.Application.Common.Interfaces;

namespace MovieWiki.Application.Admin.ReportReasons;

public record UpdateReportReasonCommand(Guid Id, string ReasonCode, string DisplayText, bool IsActive) : IRequest<ReportReasonDto>;

public class UpdateReportReasonCommandValidator : AbstractValidator<UpdateReportReasonCommand>
{
    public UpdateReportReasonCommandValidator()
    {
        RuleFor(x => x.Id).NotEmpty();
        RuleFor(x => x.ReasonCode).NotEmpty().MaximumLength(50);
        RuleFor(x => x.DisplayText).NotEmpty().MaximumLength(200);
    }
}

public class UpdateReportReasonCommandHandler : IRequestHandler<UpdateReportReasonCommand, ReportReasonDto>
{
    private readonly IApplicationDbContext _db;

    public UpdateReportReasonCommandHandler(IApplicationDbContext db) => _db = db;

    public async Task<ReportReasonDto> Handle(UpdateReportReasonCommand request, CancellationToken cancellationToken)
    {
        var entity = await _db.ReportReasons.FirstOrDefaultAsync(r => r.Id == request.Id, cancellationToken)
            ?? throw new NotFoundException("ReportReason", request.Id);

        if (await _db.ReportReasons.AnyAsync(r => r.ReasonCode == request.ReasonCode && r.Id != request.Id, cancellationToken))
            throw new ConflictException($"Report reason with code '{request.ReasonCode}' already exists.");

        entity.ReasonCode = request.ReasonCode;
        entity.DisplayText = request.DisplayText;
        entity.IsActive = request.IsActive;
        entity.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync(cancellationToken);

        return new ReportReasonDto(entity.Id, entity.ReasonCode, entity.DisplayText, entity.IsActive, entity.CreatedAt, entity.UpdatedAt);
    }
}
