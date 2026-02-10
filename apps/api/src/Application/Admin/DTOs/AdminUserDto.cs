namespace MovieWiki.Application.Admin.DTOs;

public record AdminUserDto(
    Guid Id,
    string Email,
    string Name,
    string Role,
    string Status,
    bool SpoilerSafeMode,
    int ReviewsCount,
    int ReportsCount,
    DateTime CreatedAt,
    DateTime? UpdatedAt
);
