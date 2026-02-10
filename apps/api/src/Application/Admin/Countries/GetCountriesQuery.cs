using MediatR;
using Microsoft.EntityFrameworkCore;
using MovieWiki.Application.Admin.DTOs;
using MovieWiki.Application.Common.Interfaces;

namespace MovieWiki.Application.Admin.Countries;

public record GetCountriesQuery(bool IncludeInactive = false) : IRequest<List<CountryDto>>;

public class GetCountriesQueryHandler : IRequestHandler<GetCountriesQuery, List<CountryDto>>
{
    private readonly IApplicationDbContext _db;

    public GetCountriesQueryHandler(IApplicationDbContext db) => _db = db;

    public async Task<List<CountryDto>> Handle(GetCountriesQuery request, CancellationToken cancellationToken)
    {
        var query = _db.Countries.AsQueryable();

        if (!request.IncludeInactive)
            query = query.Where(c => c.IsActive);

        return await query
            .OrderBy(c => c.DisplayOrder).ThenBy(c => c.Name)
            .Select(c => new CountryDto(c.Id, c.Name, c.Code, c.IsActive, c.DisplayOrder, c.CreatedAt, c.UpdatedAt))
            .ToListAsync(cancellationToken);
    }
}
