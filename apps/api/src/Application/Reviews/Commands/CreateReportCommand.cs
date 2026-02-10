using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using MovieWiki.Application.Common.Exceptions;
using MovieWiki.Application.Common.Interfaces;
using MovieWiki.Domain.Entities;
using MovieWiki.Domain.Enums;
using MovieWiki.Domain.Interfaces;

namespace MovieWiki.Application.Reviews.Commands;

public record CreateReportCommand(
    ReportTargetType TargetType,
    Guid TargetId,
    string ReasonCode,
    string? Details
) : IRequest<Guid>;

public class CreateReportCommandValidator : AbstractValidator<CreateReportCommand>
{
    public CreateReportCommandValidator()
    {
        RuleFor(x => x.TargetId).NotEmpty();
        RuleFor(x => x.ReasonCode).NotEmpty().MaximumLength(50);
        RuleFor(x => x.Details).MaximumLength(1000);
    }
}

public class CreateReportCommandHandler : IRequestHandler<CreateReportCommand, Guid>
{
    private readonly IApplicationDbContext _db;
    private readonly ICurrentUserService _currentUser;

    public CreateReportCommandHandler(IApplicationDbContext db, ICurrentUserService currentUser)
    {
        _db = db;
        _currentUser = currentUser;
    }

    public async Task<Guid> Handle(CreateReportCommand request, CancellationToken cancellationToken)
    {
        var userId = _currentUser.UserId ?? throw new ForbiddenException();

        // Validate target exists
        if (request.TargetType == ReportTargetType.Review)
        {
            var exists = await _db.Reviews.AnyAsync(r => r.Id == request.TargetId && !r.IsDeleted, cancellationToken);
            if (!exists) throw new NotFoundException("Review", request.TargetId);
        }
        else
        {
            var exists = await _db.ReviewComments.AnyAsync(c => c.Id == request.TargetId && !c.IsDeleted, cancellationToken);
            if (!exists) throw new NotFoundException("ReviewComment", request.TargetId);
        }

        // Check for duplicate pending report from same user
        var duplicate = await _db.Reports.AnyAsync(
            r => r.TargetId == request.TargetId
                 && r.ReporterUserId == userId
                 && r.Status == ReportStatus.Pending, cancellationToken);
        if (duplicate)
            throw new ConflictException("You have already reported this content.");

        var report = new Report
        {
            Id = Guid.NewGuid(),
            TargetType = request.TargetType,
            TargetId = request.TargetId,
            ReasonCode = request.ReasonCode,
            Details = request.Details,
            ReporterUserId = userId,
            Status = ReportStatus.Pending,
            CreatedAt = DateTime.UtcNow
        };

        _db.Reports.Add(report);
        await _db.SaveChangesAsync(cancellationToken);

        return report.Id;
    }
}
