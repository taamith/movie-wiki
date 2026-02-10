using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using MovieWiki.Application.Common.Exceptions;
using MovieWiki.Application.Common.Interfaces;
using MovieWiki.Domain.Enums;
using MovieWiki.Domain.Interfaces;

namespace MovieWiki.Application.Admin.Reports;

public record ResolveReportCommand(Guid ReportId, ReportStatus Resolution) : IRequest<Unit>;

public class ResolveReportCommandValidator : AbstractValidator<ResolveReportCommand>
{
    public ResolveReportCommandValidator()
    {
        RuleFor(x => x.ReportId).NotEmpty();
        RuleFor(x => x.Resolution).Must(s =>
            s == ReportStatus.Dismissed ||
            s == ReportStatus.ContentRemoved ||
            s == ReportStatus.UserWarned ||
            s == ReportStatus.UserBanned)
            .WithMessage("Resolution must be Dismissed, ContentRemoved, UserWarned, or UserBanned.");
    }
}

public class ResolveReportCommandHandler : IRequestHandler<ResolveReportCommand, Unit>
{
    private readonly IApplicationDbContext _db;
    private readonly ICurrentUserService _currentUser;

    public ResolveReportCommandHandler(IApplicationDbContext db, ICurrentUserService currentUser)
    {
        _db = db;
        _currentUser = currentUser;
    }

    public async Task<Unit> Handle(ResolveReportCommand request, CancellationToken cancellationToken)
    {
        var adminUserId = _currentUser.UserId ?? throw new ForbiddenException();

        var report = await _db.Reports
            .FirstOrDefaultAsync(r => r.Id == request.ReportId, cancellationToken)
            ?? throw new NotFoundException("Report", request.ReportId);

        if (report.Status != ReportStatus.Pending)
            throw new ConflictException("This report has already been resolved.");

        report.Status = request.Resolution;
        report.ResolvedByUserId = adminUserId;
        report.ResolvedAt = DateTime.UtcNow;

        // Side effects based on resolution
        if (request.Resolution == ReportStatus.ContentRemoved)
        {
            if (report.TargetType == ReportTargetType.Review)
            {
                var review = await _db.Reviews.FirstOrDefaultAsync(r => r.Id == report.TargetId, cancellationToken);
                if (review != null) { review.IsDeleted = true; review.UpdatedAt = DateTime.UtcNow; }
            }
            else
            {
                var comment = await _db.ReviewComments.FirstOrDefaultAsync(c => c.Id == report.TargetId, cancellationToken);
                if (comment != null) { comment.IsDeleted = true; comment.UpdatedAt = DateTime.UtcNow; }
            }
        }
        else if (request.Resolution == ReportStatus.UserBanned)
        {
            Guid? targetUserId = null;
            if (report.TargetType == ReportTargetType.Review)
            {
                var review = await _db.Reviews.FirstOrDefaultAsync(r => r.Id == report.TargetId, cancellationToken);
                targetUserId = review?.UserId;
            }
            else
            {
                var comment = await _db.ReviewComments.FirstOrDefaultAsync(c => c.Id == report.TargetId, cancellationToken);
                targetUserId = comment?.UserId;
            }

            if (targetUserId.HasValue)
            {
                var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == targetUserId.Value, cancellationToken);
                if (user != null)
                {
                    user.Status = UserStatus.Banned;
                    user.UpdatedAt = DateTime.UtcNow;
                }
            }
        }

        await _db.SaveChangesAsync(cancellationToken);
        return Unit.Value;
    }
}
