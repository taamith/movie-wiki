using MovieWiki.Domain.Enums;

namespace MovieWiki.Domain.Entities;

public class Report
{
    public Guid Id { get; set; }
    public ReportTargetType TargetType { get; set; }
    public Guid TargetId { get; set; }
    public string ReasonCode { get; set; } = string.Empty;
    public string? Details { get; set; }
    public Guid ReporterUserId { get; set; }
    public ReportStatus Status { get; set; } = ReportStatus.Pending;
    public Guid? ResolvedByUserId { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? ResolvedAt { get; set; }

    public User ReporterUser { get; set; } = null!;
}
