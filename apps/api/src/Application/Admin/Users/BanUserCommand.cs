using MediatR;
using Microsoft.EntityFrameworkCore;
using MovieWiki.Application.Common.Exceptions;
using MovieWiki.Application.Common.Interfaces;
using MovieWiki.Domain.Enums;

namespace MovieWiki.Application.Admin.Users;

public record BanUserCommand(Guid UserId) : IRequest<Unit>;

public class BanUserCommandHandler : IRequestHandler<BanUserCommand, Unit>
{
    private readonly IApplicationDbContext _db;

    public BanUserCommandHandler(IApplicationDbContext db) => _db = db;

    public async Task<Unit> Handle(BanUserCommand request, CancellationToken cancellationToken)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == request.UserId, cancellationToken)
            ?? throw new NotFoundException("User", request.UserId);

        user.Status = UserStatus.Banned;
        user.UpdatedAt = DateTime.UtcNow;

        // Revoke all active refresh tokens
        var tokens = await _db.RefreshTokens
            .Where(rt => rt.UserId == user.Id && rt.RevokedAt == null)
            .ToListAsync(cancellationToken);

        foreach (var token in tokens)
            token.RevokedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync(cancellationToken);

        return Unit.Value;
    }
}
