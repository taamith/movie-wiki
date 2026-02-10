namespace MovieWiki.Domain.Entities;

public class Review
{
    public Guid Id { get; set; }
    public string MovieId { get; set; } = string.Empty;
    public Guid UserId { get; set; }
    public int Rating { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Body { get; set; } = string.Empty;
    public bool ContainsSpoilers { get; set; }
    public bool IsDeleted { get; set; }
    public int HelpfulCount { get; set; }
    public int UnhelpfulCount { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }

    public User User { get; set; } = null!;
    public ICollection<ReviewComment> Comments { get; set; } = new List<ReviewComment>();
    public ICollection<ReviewVote> Votes { get; set; } = new List<ReviewVote>();
}
