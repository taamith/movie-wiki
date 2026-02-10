using MediatR;
using Microsoft.EntityFrameworkCore;
using MovieWiki.Application.Auth.DTOs;
using MovieWiki.Application.Common.Exceptions;
using MovieWiki.Application.Common.Interfaces;
using MovieWiki.Domain.Enums;

namespace MovieWiki.Application.Auth.Commands.Login;

public class LoginCommandHandler : IRequestHandler<LoginCommand, AuthResponseDto>
{
    private readonly IApplicationDbContext _db;
    private readonly IJwtTokenService _jwtService;

    public LoginCommandHandler(IApplicationDbContext db, IJwtTokenService jwtService)
    {
        _db = db;
        _jwtService = jwtService;
    }

    public async Task<AuthResponseDto> Handle(LoginCommand request, CancellationToken cancellationToken)
    {
        var user = await _db.Users
            .FirstOrDefaultAsync(u => u.Email == request.Email, cancellationToken);

        if (user == null || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
            throw new ForbiddenException("Invalid email or password.");

        if (user.Status == UserStatus.Banned)
            throw new ForbiddenException("Your account has been banned.");

        if (user.Status == UserStatus.Inactive)
            throw new ForbiddenException("Your account is inactive.");

        var tokenFamily = Guid.NewGuid().ToString();
        var accessToken = _jwtService.GenerateAccessToken(user);
        var refreshToken = _jwtService.GenerateRefreshToken(user.Id, tokenFamily, request.IpAddress, request.UserAgent);

        _db.RefreshTokens.Add(refreshToken);

        // Enforce max 5 concurrent sessions: revoke oldest excess active tokens
        var activeTokens = await _db.RefreshTokens
            .Where(rt => rt.UserId == user.Id && rt.RevokedAt == null && rt.ExpiresAt > DateTime.UtcNow)
            .OrderBy(rt => rt.CreatedAt)
            .ToListAsync(cancellationToken);

        const int maxSessions = 5;
        if (activeTokens.Count >= maxSessions)
        {
            foreach (var t in activeTokens.Take(activeTokens.Count - maxSessions + 1))
                t.RevokedAt = DateTime.UtcNow;
        }

        await _db.SaveChangesAsync(cancellationToken);

        return new AuthResponseDto(
            accessToken,
            refreshToken.Token,
            refreshToken.ExpiresAt,
            user.Id
        );
    }
}
