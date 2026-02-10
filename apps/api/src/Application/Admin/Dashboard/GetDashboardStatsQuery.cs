using MediatR;
using Microsoft.EntityFrameworkCore;
using MovieWiki.Application.Admin.DTOs;
using MovieWiki.Application.Common.Interfaces;
using MovieWiki.Domain.Enums;

namespace MovieWiki.Application.Admin.Dashboard;

public record GetDashboardStatsQuery : IRequest<DashboardStatsDto>;

public class GetDashboardStatsQueryHandler : IRequestHandler<GetDashboardStatsQuery, DashboardStatsDto>
{
    private readonly IApplicationDbContext _db;

    public GetDashboardStatsQueryHandler(IApplicationDbContext db) => _db = db;

    public async Task<DashboardStatsDto> Handle(GetDashboardStatsQuery request, CancellationToken cancellationToken)
    {
        var totalUsers = await _db.Users.CountAsync(cancellationToken);
        var totalReviews = await _db.Reviews.CountAsync(r => !r.IsDeleted, cancellationToken);
        var pendingReports = await _db.Reports.CountAsync(r => r.Status == ReportStatus.Pending, cancellationToken);
        var activeUsers = await _db.Users.CountAsync(u => u.Status == UserStatus.Active, cancellationToken);
        var bannedUsers = await _db.Users.CountAsync(u => u.Status == UserStatus.Banned, cancellationToken);

        var since24h = DateTime.UtcNow.AddHours(-24);
        var recentAuditActions = await _db.AuditLogs.CountAsync(a => a.Timestamp >= since24h, cancellationToken);

        return new DashboardStatsDto(totalUsers, totalReviews, pendingReports, activeUsers, bannedUsers, recentAuditActions);
    }
}
