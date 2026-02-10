using MediatR;
using MovieWiki.Application.Auth.DTOs;

namespace MovieWiki.Application.Auth.Commands.RefreshToken;

public record RefreshTokenCommand(string Token, string? IpAddress = null, string? UserAgent = null) : IRequest<AuthResponseDto>;
