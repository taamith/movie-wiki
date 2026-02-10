using MovieWiki.Domain.Enums;

namespace MovieWiki.Application.Admin.DTOs;

public record ReportDto(
    Guid Id,
    ReportTargetType TargetType,
    Guid TargetId,
    string ReasonCode,
    string? Details,
    Guid ReporterUserId,
    string ReporterUserName,
    ReportStatus Status,
    Guid? ResolvedByUserId,
    DateTime CreatedAt,
    DateTime? ResolvedAt
);
