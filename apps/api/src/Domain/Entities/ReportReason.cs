namespace MovieWiki.Domain.Entities;

public class ReportReason
{
    public Guid Id { get; set; }
    public string ReasonCode { get; set; } = string.Empty;
    public string DisplayText { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }
}
