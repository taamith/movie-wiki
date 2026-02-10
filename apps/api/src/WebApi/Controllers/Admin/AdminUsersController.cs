using System.Text.Json;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MovieWiki.Application.Admin.Users;
using MovieWiki.Application.Common.Interfaces;
using MovieWiki.Domain.Interfaces;

namespace MovieWiki.WebApi.Controllers.Admin;

[ApiController]
[Route("api/admin/users")]
[Authorize(Policy = "AdminOnly")]
public class AdminUsersController : ControllerBase
{
    private readonly IMediator _mediator;
    private readonly IAuditService _audit;
    private readonly ICurrentUserService _currentUser;

    public AdminUsersController(IMediator mediator, IAuditService audit, ICurrentUserService currentUser)
    {
        _mediator = mediator;
        _audit = audit;
        _currentUser = currentUser;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? q, [FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        var result = await _mediator.Send(new GetUsersQuery(q, page, pageSize));
        return Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateUserCommand command)
    {
        var result = await _mediator.Send(command);
        await _audit.LogAsync(_currentUser.UserId!.Value, "Create", "User", result.Id.ToString(),
            JsonSerializer.Serialize(new { result.Email, result.Role }));
        return CreatedAtAction(nameof(GetAll), null, result);
    }

    [HttpPatch("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateUserCommand command)
    {
        if (id != command.Id)
            return BadRequest("Route id must match body id.");

        var result = await _mediator.Send(command);
        await _audit.LogAsync(_currentUser.UserId!.Value, "Update", "User", result.Id.ToString(),
            JsonSerializer.Serialize(new { result.Name, result.Role, result.Status }));
        return Ok(result);
    }

    [HttpPost("{id:guid}/reset-password")]
    public async Task<IActionResult> ResetPassword(Guid id, [FromBody] ResetPasswordRequest request)
    {
        await _mediator.Send(new ResetPasswordCommand(id, request.NewPassword));
        await _audit.LogAsync(_currentUser.UserId!.Value, "ResetPassword", "User", id.ToString());
        return NoContent();
    }

    [HttpPost("{id:guid}/ban")]
    public async Task<IActionResult> Ban(Guid id)
    {
        await _mediator.Send(new BanUserCommand(id));
        await _audit.LogAsync(_currentUser.UserId!.Value, "Ban", "User", id.ToString());
        return NoContent();
    }

    [HttpPost("{id:guid}/unban")]
    public async Task<IActionResult> Unban(Guid id)
    {
        await _mediator.Send(new UnbanUserCommand(id));
        await _audit.LogAsync(_currentUser.UserId!.Value, "Unban", "User", id.ToString());
        return NoContent();
    }
}

public record ResetPasswordRequest(string NewPassword);
