using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using MovieWiki.Application.Admin.DTOs;
using MovieWiki.Application.Common.Exceptions;
using MovieWiki.Application.Common.Interfaces;
using MovieWiki.Domain.Entities;
using MovieWiki.Domain.Enums;

namespace MovieWiki.Application.Admin.Users;

public record CreateUserCommand(string Email, string Name, string Role, string TemporaryPassword) : IRequest<AdminUserDto>;

public class CreateUserCommandValidator : AbstractValidator<CreateUserCommand>
{
    public CreateUserCommandValidator()
    {
        RuleFor(x => x.Email).NotEmpty().EmailAddress().MaximumLength(256);
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Role).NotEmpty().Must(r => r is "Admin" or "User").WithMessage("Role must be Admin or User.");
        RuleFor(x => x.TemporaryPassword).NotEmpty().MinimumLength(6).MaximumLength(100);
    }
}

public class CreateUserCommandHandler : IRequestHandler<CreateUserCommand, AdminUserDto>
{
    private readonly IApplicationDbContext _db;

    public CreateUserCommandHandler(IApplicationDbContext db) => _db = db;

    public async Task<AdminUserDto> Handle(CreateUserCommand request, CancellationToken cancellationToken)
    {
        if (await _db.Users.AnyAsync(u => u.Email == request.Email, cancellationToken))
            throw new ConflictException($"User with email '{request.Email}' already exists.");

        var entity = new User
        {
            Id = Guid.NewGuid(),
            Email = request.Email,
            Name = request.Name,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.TemporaryPassword),
            Role = Enum.Parse<UserRole>(request.Role),
            Status = UserStatus.Active,
            CreatedAt = DateTime.UtcNow
        };

        _db.Users.Add(entity);
        await _db.SaveChangesAsync(cancellationToken);

        return new AdminUserDto(entity.Id, entity.Email, entity.Name, entity.Role.ToString(), entity.Status.ToString(), entity.SpoilerSafeMode, 0, 0, entity.CreatedAt, entity.UpdatedAt);
    }
}
