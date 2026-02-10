namespace MovieWiki.Application.Admin.DTOs;

public record GenreDto(Guid Id, string Name, string Slug, bool IsActive, int DisplayOrder, DateTime CreatedAt, DateTime? UpdatedAt);
