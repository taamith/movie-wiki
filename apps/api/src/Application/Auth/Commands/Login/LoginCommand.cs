using MediatR;
using MovieWiki.Application.Auth.DTOs;

namespace MovieWiki.Application.Auth.Commands.Login;

public record LoginCommand(string Email, string Password, string? IpAddress = null, string? UserAgent = null) : IRequest<AuthResponseDto>;
