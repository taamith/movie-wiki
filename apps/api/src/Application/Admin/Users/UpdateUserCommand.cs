using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using MovieWiki.Application.Admin.DTOs;
using MovieWiki.Application.Common.Exceptions;
using MovieWiki.Application.Common.Interfaces;
using MovieWiki.Domain.Enums;

namespace MovieWiki.Application.Admin.Users;

public record UpdateUserCommand(Guid Id, string Name, string Role, string Status) : IRequest<AdminUserDto>;

public class UpdateUserCommandValidator : AbstractValidator<UpdateUserCommand>
{
    public UpdateUserCommandValidator()
    {
        RuleFor(x => x.Id).NotEmpty();
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Role).NotEmpty().Must(r => r is "Admin" or "User").WithMessage("Role must be Admin or User.");
        RuleFor(x => x.Status).NotEmpty().Must(s => s is "Active" or "Inactive" or "Banned").WithMessage("Status must be Active, Inactive, or Banned.");
    }
}

public class UpdateUserCommandHandler : IRequestHandler<UpdateUserCommand, AdminUserDto>
{
    private readonly IApplicationDbContext _db;

    public UpdateUserCommandHandler(IApplicationDbContext db) => _db = db;

    public async Task<AdminUserDto> Handle(UpdateUserCommand request, CancellationToken cancellationToken)
    {
        var entity = await _db.Users.FirstOrDefaultAsync(u => u.Id == request.Id, cancellationToken)
            ?? throw new NotFoundException("User", request.Id);

        entity.Name = request.Name;
        entity.Role = Enum.Parse<UserRole>(request.Role);
        entity.Status = Enum.Parse<UserStatus>(request.Status);
        entity.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync(cancellationToken);

        var reviewsCount = await _db.Reviews.CountAsync(r => r.UserId == entity.Id && !r.IsDeleted, cancellationToken);
        var reportsCount = await _db.Reports.CountAsync(r => r.ReporterUserId == entity.Id, cancellationToken);

        return new AdminUserDto(entity.Id, entity.Email, entity.Name, entity.Role.ToString(), entity.Status.ToString(), entity.SpoilerSafeMode, reviewsCount, reportsCount, entity.CreatedAt, entity.UpdatedAt);
    }
}
