using System.Text.Json;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using MovieWiki.Application.Auth.Commands.Login;
using MovieWiki.Application.Auth.Commands.Logout;
using MovieWiki.Application.Auth.Commands.RefreshToken;
using MovieWiki.Application.Auth.Commands.RevokeAllSessions;
using MovieWiki.Application.Auth.Queries.GetCurrentUser;
using MovieWiki.Application.Common.Interfaces;
using MovieWiki.Domain.Interfaces;

namespace MovieWiki.WebApi.Controllers;

[ApiController]
[Route("api")]
public class AuthController : ControllerBase
{
    private readonly IMediator _mediator;
    private readonly IAuditService _audit;
    private readonly ICurrentUserService _currentUser;

    public AuthController(IMediator mediator, IAuditService audit, ICurrentUserService currentUser)
    {
        _mediator = mediator;
        _audit = audit;
        _currentUser = currentUser;
    }

    [HttpPost("auth/login")]
    [EnableRateLimiting("AuthLogin")]
    public async Task<IActionResult> Login([FromBody] LoginCommand command)
    {
        var ip = HttpContext.Connection.RemoteIpAddress?.ToString();
        var ua = HttpContext.Request.Headers.UserAgent.ToString();
        var enriched = command with { IpAddress = ip, UserAgent = ua };
        var result = await _mediator.Send(enriched);
        await _audit.LogAsync(result.UserId, "Login", "User", result.UserId.ToString(),
            JsonSerializer.Serialize(new { IpAddress = ip }));
        return Ok(result);
    }

    [HttpPost("auth/refresh")]
    [EnableRateLimiting("AuthRefresh")]
    public async Task<IActionResult> Refresh([FromBody] RefreshTokenCommand command)
    {
        var ip = HttpContext.Connection.RemoteIpAddress?.ToString();
        var ua = HttpContext.Request.Headers.UserAgent.ToString();
        var enriched = command with { IpAddress = ip, UserAgent = ua };
        var result = await _mediator.Send(enriched);
        await _audit.LogAsync(result.UserId, "RefreshToken", "User", result.UserId.ToString(),
            JsonSerializer.Serialize(new { IpAddress = ip }));
        return Ok(result);
    }

    [HttpPost("auth/logout")]
    [Authorize]
    public async Task<IActionResult> Logout([FromBody] LogoutCommand command)
    {
        await _mediator.Send(command);
        await _audit.LogAsync(_currentUser.UserId!.Value, "Logout", "User",
            _currentUser.UserId.Value.ToString());
        return NoContent();
    }

    [HttpPost("auth/revoke-all-sessions")]
    [Authorize]
    public async Task<IActionResult> RevokeAllSessions()
    {
        await _mediator.Send(new RevokeAllSessionsCommand());
        await _audit.LogAsync(_currentUser.UserId!.Value, "RevokeAllSessions", "User",
            _currentUser.UserId.Value.ToString());
        return NoContent();
    }

    [HttpGet("me")]
    [Authorize]
    public async Task<IActionResult> GetCurrentUser()
    {
        var result = await _mediator.Send(new GetCurrentUserQuery());
        return Ok(result);
    }
}
