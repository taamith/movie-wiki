namespace MovieWiki.Application.Auth.DTOs;

public record CurrentUserDto(
    Guid Id,
    string Email,
    string Name,
    string Role,
    bool SpoilerSafeMode
);
