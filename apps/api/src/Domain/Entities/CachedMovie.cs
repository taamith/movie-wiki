namespace MovieWiki.Domain.Entities;

public class CachedMovie
{
    public string Id { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string? OriginalTitle { get; set; }
    public int? Year { get; set; }
    public int? Runtime { get; set; }
    public string? Synopsis { get; set; }
    public string? PosterUrl { get; set; }
    public string? BackdropUrl { get; set; }
    public string? TrailerUrl { get; set; }
    public string? GenresJson { get; set; }
    public string? LanguagesJson { get; set; }
    public string? CountryCode { get; set; }
    public string? CertificationCode { get; set; }
    public string? KeywordsJson { get; set; }
    public string? CastJson { get; set; }
    public string? CrewJson { get; set; }
    public double? ExternalRating { get; set; }
    public DateTime CachedAt { get; set; } = DateTime.UtcNow;
    public DateTime ExpiresAt { get; set; }
}
