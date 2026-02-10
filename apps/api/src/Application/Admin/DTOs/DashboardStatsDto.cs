namespace MovieWiki.Application.Admin.DTOs;

public record DashboardStatsDto(
    int TotalUsers,
    int TotalReviews,
    int PendingReports,
    int ActiveUsers,
    int BannedUsers,
    int RecentAuditActions
);
