using MediatR;
using Microsoft.EntityFrameworkCore;
using MovieWiki.Application.Admin.DTOs;
using MovieWiki.Application.Common.Interfaces;

namespace MovieWiki.Application.Admin.Certifications;

public record GetCertificationsQuery(bool IncludeInactive = false) : IRequest<List<CertificationDto>>;

public class GetCertificationsQueryHandler : IRequestHandler<GetCertificationsQuery, List<CertificationDto>>
{
    private readonly IApplicationDbContext _db;

    public GetCertificationsQueryHandler(IApplicationDbContext db) => _db = db;

    public async Task<List<CertificationDto>> Handle(GetCertificationsQuery request, CancellationToken cancellationToken)
    {
        var query = _db.Certifications.AsQueryable();

        if (!request.IncludeInactive)
            query = query.Where(c => c.IsActive);

        return await query
            .OrderBy(c => c.CountryCode).ThenBy(c => c.System).ThenBy(c => c.Code)
            .Select(c => new CertificationDto(c.Id, c.System, c.Code, c.Description, c.CountryCode, c.IsActive, c.CreatedAt, c.UpdatedAt))
            .ToListAsync(cancellationToken);
    }
}
