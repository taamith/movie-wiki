using MediatR;
using Microsoft.AspNetCore.Mvc;
using MovieWiki.Application.Movies.Queries;

namespace MovieWiki.WebApi.Controllers;

[ApiController]
[Route("api/movies")]
public class MoviesController : ControllerBase
{
    private readonly IMediator _mediator;

    public MoviesController(IMediator mediator) => _mediator = mediator;

    [HttpGet]
    public async Task<IActionResult> GetMovies(
        [FromQuery] string? q,
        [FromQuery] string? genre,
        [FromQuery] string? language,
        [FromQuery] string? country,
        [FromQuery] string? cert,
        [FromQuery] int? yearFrom,
        [FromQuery] int? yearTo,
        [FromQuery] string sort = "popular",
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        var result = await _mediator.Send(new GetMoviesQuery(
            q, genre, language, country, cert,
            yearFrom, yearTo, sort, page, pageSize));
        return Ok(result);
    }

    [HttpGet("{movieId}")]
    public async Task<IActionResult> GetMovieById(string movieId)
    {
        var result = await _mediator.Send(new GetMovieByIdQuery(movieId));
        return Ok(result);
    }

    [HttpGet("{movieId}/similar")]
    public async Task<IActionResult> GetSimilarMovies(string movieId)
    {
        var result = await _mediator.Send(new GetSimilarMoviesQuery(movieId));
        return Ok(result);
    }

    [HttpGet("{movieId}/reviews")]
    public async Task<IActionResult> GetMovieReviews(
        string movieId,
        [FromQuery] string sort = "newest",
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10)
    {
        var result = await _mediator.Send(new GetMovieReviewsQuery(movieId, sort, page, pageSize));
        return Ok(result);
    }
}
