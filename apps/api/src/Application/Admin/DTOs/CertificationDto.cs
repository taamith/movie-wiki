namespace MovieWiki.Application.Admin.DTOs;

public record CertificationDto(Guid Id, string System, string Code, string Description, string CountryCode, bool IsActive, DateTime CreatedAt, DateTime? UpdatedAt);
