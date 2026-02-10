using MediatR;
using Microsoft.EntityFrameworkCore;
using MovieWiki.Application.Admin.DTOs;
using MovieWiki.Application.Common.Interfaces;

namespace MovieWiki.Application.Admin.ReportReasons;

public record GetReportReasonsQuery(bool IncludeInactive = false) : IRequest<List<ReportReasonDto>>;

public class GetReportReasonsQueryHandler : IRequestHandler<GetReportReasonsQuery, List<ReportReasonDto>>
{
    private readonly IApplicationDbContext _db;

    public GetReportReasonsQueryHandler(IApplicationDbContext db) => _db = db;

    public async Task<List<ReportReasonDto>> Handle(GetReportReasonsQuery request, CancellationToken cancellationToken)
    {
        var query = _db.ReportReasons.AsQueryable();

        if (!request.IncludeInactive)
            query = query.Where(r => r.IsActive);

        return await query
            .OrderBy(r => r.ReasonCode)
            .Select(r => new ReportReasonDto(r.Id, r.ReasonCode, r.DisplayText, r.IsActive, r.CreatedAt, r.UpdatedAt))
            .ToListAsync(cancellationToken);
    }
}
