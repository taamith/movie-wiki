using MediatR;
using Microsoft.EntityFrameworkCore;
using MovieWiki.Application.Admin.DTOs;
using MovieWiki.Application.Common.Interfaces;

namespace MovieWiki.Application.Admin.Languages;

public record GetLanguagesQuery(bool IncludeInactive = false) : IRequest<List<LanguageDto>>;

public class GetLanguagesQueryHandler : IRequestHandler<GetLanguagesQuery, List<LanguageDto>>
{
    private readonly IApplicationDbContext _db;

    public GetLanguagesQueryHandler(IApplicationDbContext db) => _db = db;

    public async Task<List<LanguageDto>> Handle(GetLanguagesQuery request, CancellationToken cancellationToken)
    {
        var query = _db.Languages.AsQueryable();

        if (!request.IncludeInactive)
            query = query.Where(l => l.IsActive);

        return await query
            .OrderBy(l => l.DisplayOrder).ThenBy(l => l.Name)
            .Select(l => new LanguageDto(l.Id, l.Name, l.Code, l.IsActive, l.DisplayOrder, l.CreatedAt, l.UpdatedAt))
            .ToListAsync(cancellationToken);
    }
}
