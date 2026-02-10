using MovieWiki.Application.Common.Interfaces;
using MovieWiki.Domain.Entities;
using MovieWiki.Infrastructure.Persistence;

namespace MovieWiki.Infrastructure.Services;

public class AuditService : IAuditService
{
    private readonly ApplicationDbContext _db;

    public AuditService(ApplicationDbContext db) => _db = db;

    public async Task LogAsync(Guid actorUserId, string actionType, string entityType, string entityId, string? metadata = null, CancellationToken cancellationToken = default)
    {
        _db.AuditLogs.Add(new AuditLog
        {
            Id = Guid.NewGuid(),
            ActorUserId = actorUserId,
            ActionType = actionType,
            EntityType = entityType,
            EntityId = entityId,
            Metadata = metadata,
            Timestamp = DateTime.UtcNow
        });

        await _db.SaveChangesAsync(cancellationToken);
    }
}
