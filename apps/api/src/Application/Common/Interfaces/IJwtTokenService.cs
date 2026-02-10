using MovieWiki.Domain.Entities;

namespace MovieWiki.Application.Common.Interfaces;

public interface IJwtTokenService
{
    string GenerateAccessToken(User user);
    RefreshToken GenerateRefreshToken(Guid userId, string tokenFamily, string? ipAddress = null, string? userAgent = null);
}
