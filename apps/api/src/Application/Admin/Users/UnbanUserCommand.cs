using MediatR;
using Microsoft.EntityFrameworkCore;
using MovieWiki.Application.Common.Exceptions;
using MovieWiki.Application.Common.Interfaces;
using MovieWiki.Domain.Enums;

namespace MovieWiki.Application.Admin.Users;

public record UnbanUserCommand(Guid UserId) : IRequest<Unit>;

public class UnbanUserCommandHandler : IRequestHandler<UnbanUserCommand, Unit>
{
    private readonly IApplicationDbContext _db;

    public UnbanUserCommandHandler(IApplicationDbContext db) => _db = db;

    public async Task<Unit> Handle(UnbanUserCommand request, CancellationToken cancellationToken)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == request.UserId, cancellationToken)
            ?? throw new NotFoundException("User", request.UserId);

        if (user.Status != UserStatus.Banned)
            throw new ConflictException("User is not banned.");

        user.Status = UserStatus.Active;
        user.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync(cancellationToken);

        return Unit.Value;
    }
}
