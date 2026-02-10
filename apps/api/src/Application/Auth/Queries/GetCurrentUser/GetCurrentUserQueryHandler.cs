using MediatR;
using Microsoft.EntityFrameworkCore;
using MovieWiki.Application.Auth.DTOs;
using MovieWiki.Application.Common.Exceptions;
using MovieWiki.Application.Common.Interfaces;
using MovieWiki.Domain.Interfaces;

namespace MovieWiki.Application.Auth.Queries.GetCurrentUser;

public class GetCurrentUserQueryHandler : IRequestHandler<GetCurrentUserQuery, CurrentUserDto>
{
    private readonly IApplicationDbContext _db;
    private readonly ICurrentUserService _currentUser;

    public GetCurrentUserQueryHandler(IApplicationDbContext db, ICurrentUserService currentUser)
    {
        _db = db;
        _currentUser = currentUser;
    }

    public async Task<CurrentUserDto> Handle(GetCurrentUserQuery request, CancellationToken cancellationToken)
    {
        if (!_currentUser.IsAuthenticated || _currentUser.UserId == null)
            throw new ForbiddenException("Not authenticated.");

        var user = await _db.Users
            .FirstOrDefaultAsync(u => u.Id == _currentUser.UserId.Value, cancellationToken)
            ?? throw new NotFoundException("User", _currentUser.UserId.Value);

        return new CurrentUserDto(
            user.Id,
            user.Email,
            user.Name,
            user.Role.ToString(),
            user.SpoilerSafeMode
        );
    }
}
