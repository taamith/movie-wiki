namespace MovieWiki.Domain.Entities;

public class AuditLog
{
    public Guid Id { get; set; }
    public Guid ActorUserId { get; set; }
    public string ActionType { get; set; } = string.Empty;
    public string EntityType { get; set; } = string.Empty;
    public string EntityId { get; set; } = string.Empty;
    public string? Metadata { get; set; }
    public DateTime Timestamp { get; set; } = DateTime.UtcNow;
}
