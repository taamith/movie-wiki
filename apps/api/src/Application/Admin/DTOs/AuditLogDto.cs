namespace MovieWiki.Application.Admin.DTOs;

public record AuditLogDto(
    Guid Id,
    Guid ActorUserId,
    string ActorUserName,
    string ActionType,
    string EntityType,
    string EntityId,
    string? Metadata,
    DateTime Timestamp
);
