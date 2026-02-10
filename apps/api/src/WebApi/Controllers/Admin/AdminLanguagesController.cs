using System.Text.Json;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MovieWiki.Application.Admin.Languages;
using MovieWiki.Application.Common.Interfaces;
using MovieWiki.Domain.Interfaces;

namespace MovieWiki.WebApi.Controllers.Admin;

[ApiController]
[Route("api/admin/languages")]
[Authorize(Policy = "AdminOnly")]
public class AdminLanguagesController : ControllerBase
{
    private readonly IMediator _mediator;
    private readonly IAuditService _audit;
    private readonly ICurrentUserService _currentUser;

    public AdminLanguagesController(IMediator mediator, IAuditService audit, ICurrentUserService currentUser)
    {
        _mediator = mediator;
        _audit = audit;
        _currentUser = currentUser;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] bool includeInactive = true)
    {
        var result = await _mediator.Send(new GetLanguagesQuery(includeInactive));
        return Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateLanguageCommand command)
    {
        var result = await _mediator.Send(command);
        await _audit.LogAsync(_currentUser.UserId!.Value, "Create", "Language", result.Id.ToString(),
            JsonSerializer.Serialize(new { result.Name, result.Code }));
        return CreatedAtAction(nameof(GetAll), null, result);
    }

    [HttpPatch("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateLanguageCommand command)
    {
        if (id != command.Id)
            return BadRequest("Route id must match body id.");

        var result = await _mediator.Send(command);
        await _audit.LogAsync(_currentUser.UserId!.Value, "Update", "Language", result.Id.ToString(),
            JsonSerializer.Serialize(new { result.Name, result.Code, result.IsActive }));
        return Ok(result);
    }
}
