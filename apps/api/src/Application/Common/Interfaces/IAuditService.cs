namespace MovieWiki.Application.Common.Interfaces;

public interface IAuditService
{
    Task LogAsync(Guid actorUserId, string actionType, string entityType, string entityId, string? metadata = null, CancellationToken cancellationToken = default);
}
