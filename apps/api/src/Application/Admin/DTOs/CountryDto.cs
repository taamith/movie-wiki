namespace MovieWiki.Application.Admin.DTOs;

public record CountryDto(Guid Id, string Name, string Code, bool IsActive, int DisplayOrder, DateTime CreatedAt, DateTime? UpdatedAt);
