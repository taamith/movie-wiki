using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using MovieWiki.Application.Reviews.Commands;
using MovieWiki.Application.Reviews.Queries;

namespace MovieWiki.WebApi.Controllers;

[ApiController]
[Route("api/reviews")]
public class ReviewsController : ControllerBase
{
    private readonly IMediator _mediator;

    public ReviewsController(IMediator mediator) => _mediator = mediator;

    [HttpPost]
    [Authorize]
    [EnableRateLimiting("WriteEndpoint")]
    public async Task<IActionResult> Create([FromBody] CreateReviewCommand command)
    {
        var result = await _mediator.Send(command);
        return CreatedAtAction(nameof(Create), new { id = result.Id }, result);
    }

    [HttpPut("{reviewId:guid}")]
    [Authorize]
    [EnableRateLimiting("WriteEndpoint")]
    public async Task<IActionResult> Update(Guid reviewId, [FromBody] UpdateReviewCommand command)
    {
        if (reviewId != command.ReviewId)
            return BadRequest("Route id must match body id.");
        var result = await _mediator.Send(command);
        return Ok(result);
    }

    [HttpDelete("{reviewId:guid}")]
    [Authorize]
    [EnableRateLimiting("WriteEndpoint")]
    public async Task<IActionResult> Delete(Guid reviewId)
    {
        await _mediator.Send(new DeleteReviewCommand(reviewId));
        return NoContent();
    }

    [HttpPost("{reviewId:guid}/vote")]
    [Authorize]
    [EnableRateLimiting("WriteEndpoint")]
    public async Task<IActionResult> Vote(Guid reviewId, [FromBody] VoteRequest request)
    {
        var result = await _mediator.Send(new VoteReviewCommand(reviewId, request.Value));
        return Ok(result);
    }

    [HttpGet("{reviewId:guid}/comments")]
    public async Task<IActionResult> GetComments(
        Guid reviewId,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        var result = await _mediator.Send(new GetReviewCommentsQuery(reviewId, page, pageSize));
        return Ok(result);
    }

    [HttpPost("{reviewId:guid}/comments")]
    [Authorize]
    [EnableRateLimiting("WriteEndpoint")]
    public async Task<IActionResult> CreateComment(
        Guid reviewId,
        [FromBody] CreateCommentRequest request)
    {
        var result = await _mediator.Send(new CreateReviewCommentCommand(reviewId, request.Body));
        return CreatedAtAction(nameof(GetComments), new { reviewId }, result);
    }

    [HttpDelete("comments/{commentId:guid}")]
    [Authorize]
    [EnableRateLimiting("WriteEndpoint")]
    public async Task<IActionResult> DeleteComment(Guid commentId)
    {
        await _mediator.Send(new DeleteReviewCommentCommand(commentId));
        return NoContent();
    }

    [HttpPost("report")]
    [Authorize]
    [EnableRateLimiting("WriteEndpoint")]
    public async Task<IActionResult> Report([FromBody] CreateReportCommand command)
    {
        var id = await _mediator.Send(command);
        return Ok(new { id });
    }
}

public record VoteRequest(int Value);
public record CreateCommentRequest(string Body);
