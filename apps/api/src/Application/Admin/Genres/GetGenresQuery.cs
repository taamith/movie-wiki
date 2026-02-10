using MediatR;
using Microsoft.EntityFrameworkCore;
using MovieWiki.Application.Admin.DTOs;
using MovieWiki.Application.Common.Interfaces;

namespace MovieWiki.Application.Admin.Genres;

public record GetGenresQuery(bool IncludeInactive = false) : IRequest<List<GenreDto>>;

public class GetGenresQueryHandler : IRequestHandler<GetGenresQuery, List<GenreDto>>
{
    private readonly IApplicationDbContext _db;

    public GetGenresQueryHandler(IApplicationDbContext db) => _db = db;

    public async Task<List<GenreDto>> Handle(GetGenresQuery request, CancellationToken cancellationToken)
    {
        var query = _db.Genres.AsQueryable();

        if (!request.IncludeInactive)
            query = query.Where(g => g.IsActive);

        return await query
            .OrderBy(g => g.DisplayOrder).ThenBy(g => g.Name)
            .Select(g => new GenreDto(g.Id, g.Name, g.Slug, g.IsActive, g.DisplayOrder, g.CreatedAt, g.UpdatedAt))
            .ToListAsync(cancellationToken);
    }
}
