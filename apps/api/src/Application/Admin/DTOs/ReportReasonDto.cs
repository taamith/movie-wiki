namespace MovieWiki.Application.Admin.DTOs;

public record ReportReasonDto(Guid Id, string ReasonCode, string DisplayText, bool IsActive, DateTime CreatedAt, DateTime? UpdatedAt);
