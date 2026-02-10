using System.Text.Json;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MovieWiki.Application.Admin.Reports;
using MovieWiki.Application.Common.Interfaces;
using MovieWiki.Domain.Enums;
using MovieWiki.Domain.Interfaces;

namespace MovieWiki.WebApi.Controllers.Admin;

[ApiController]
[Route("api/admin/reports")]
[Authorize(Policy = "AdminOnly")]
public class AdminReportsController : ControllerBase
{
    private readonly IMediator _mediator;
    private readonly IAuditService _audit;
    private readonly ICurrentUserService _currentUser;

    public AdminReportsController(IMediator mediator, IAuditService audit, ICurrentUserService currentUser)
    {
        _mediator = mediator;
        _audit = audit;
        _currentUser = currentUser;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] ReportStatus? status,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        var result = await _mediator.Send(new GetReportsQuery(status, page, pageSize));
        return Ok(result);
    }

    [HttpPost("{reportId:guid}/resolve")]
    public async Task<IActionResult> Resolve(Guid reportId, [FromBody] ResolveRequest request)
    {
        await _mediator.Send(new ResolveReportCommand(reportId, request.Resolution));
        await _audit.LogAsync(_currentUser.UserId!.Value, "ResolveReport", "Report",
            reportId.ToString(), JsonSerializer.Serialize(new { request.Resolution }));
        return NoContent();
    }
}

public record ResolveRequest(ReportStatus Resolution);
