using MovieWiki.Domain.Enums;

namespace MovieWiki.Domain.Interfaces;

public interface ICurrentUserService
{
    Guid? UserId { get; }
    UserRole? Role { get; }
    bool IsAuthenticated { get; }
}
