using MediatR;

namespace MovieWiki.Application.Auth.Commands.Logout;

public record LogoutCommand(string RefreshToken) : IRequest<Unit>;
