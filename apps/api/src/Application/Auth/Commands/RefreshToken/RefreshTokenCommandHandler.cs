using MediatR;
using Microsoft.EntityFrameworkCore;
using MovieWiki.Application.Auth.DTOs;
using MovieWiki.Application.Common.Exceptions;
using MovieWiki.Application.Common.Interfaces;

namespace MovieWiki.Application.Auth.Commands.RefreshToken;

public class RefreshTokenCommandHandler : IRequestHandler<RefreshTokenCommand, AuthResponseDto>
{
    private readonly IApplicationDbContext _db;
    private readonly IJwtTokenService _jwtService;

    public RefreshTokenCommandHandler(IApplicationDbContext db, IJwtTokenService jwtService)
    {
        _db = db;
        _jwtService = jwtService;
    }

    public async Task<AuthResponseDto> Handle(RefreshTokenCommand request, CancellationToken cancellationToken)
    {
        var existingToken = await _db.RefreshTokens
            .Include(rt => rt.User)
            .FirstOrDefaultAsync(rt => rt.Token == request.Token, cancellationToken);

        if (existingToken == null)
            throw new ForbiddenException("Invalid refresh token.");

        // Reuse detection: if this token was already revoked, revoke all user sessions
        if (existingToken.IsRevoked)
        {
            var allActive = await _db.RefreshTokens
                .Where(rt => rt.UserId == existingToken.UserId && rt.RevokedAt == null)
                .ToListAsync(cancellationToken);
            foreach (var t in allActive)
                t.RevokedAt = DateTime.UtcNow;
            await _db.SaveChangesAsync(cancellationToken);
            throw new ForbiddenException("Token reuse detected. All sessions have been revoked for security.");
        }

        if (existingToken.IsExpired)
            throw new ForbiddenException("Refresh token has expired.");

        // Revoke old token and link to its replacement
        existingToken.RevokedAt = DateTime.UtcNow;

        // Generate new tokens, inheriting the token family
        var accessToken = _jwtService.GenerateAccessToken(existingToken.User);
        var newRefreshToken = _jwtService.GenerateRefreshToken(
            existingToken.UserId,
            existingToken.TokenFamily ?? Guid.NewGuid().ToString(),
            request.IpAddress,
            request.UserAgent);

        existingToken.ReplacedByToken = newRefreshToken.Token;

        _db.RefreshTokens.Add(newRefreshToken);
        await _db.SaveChangesAsync(cancellationToken);

        return new AuthResponseDto(
            accessToken,
            newRefreshToken.Token,
            newRefreshToken.ExpiresAt,
            existingToken.UserId
        );
    }
}
