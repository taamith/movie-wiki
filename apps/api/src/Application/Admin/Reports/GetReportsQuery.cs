using MediatR;
using Microsoft.EntityFrameworkCore;
using MovieWiki.Application.Admin.DTOs;
using MovieWiki.Application.Common.Interfaces;
using MovieWiki.Application.Common.Models;
using MovieWiki.Domain.Enums;

namespace MovieWiki.Application.Admin.Reports;

public record GetReportsQuery(ReportStatus? Status = null, int Page = 1, int PageSize = 20)
    : IRequest<PaginatedList<ReportDto>>;

public class GetReportsQueryHandler : IRequestHandler<GetReportsQuery, PaginatedList<ReportDto>>
{
    private readonly IApplicationDbContext _db;

    public GetReportsQueryHandler(IApplicationDbContext db) => _db = db;

    public async Task<PaginatedList<ReportDto>> Handle(GetReportsQuery request, CancellationToken cancellationToken)
    {
        var query = _db.Reports
            .Include(r => r.ReporterUser)
            .AsQueryable();

        if (request.Status.HasValue)
            query = query.Where(r => r.Status == request.Status.Value);

        var projected = query
            .OrderByDescending(r => r.CreatedAt)
            .Select(r => new ReportDto(
                r.Id,
                r.TargetType,
                r.TargetId,
                r.ReasonCode,
                r.Details,
                r.ReporterUserId,
                r.ReporterUser.Name,
                r.Status,
                r.ResolvedByUserId,
                r.CreatedAt,
                r.ResolvedAt
            ));

        return await PaginatedList<ReportDto>.CreateAsync(projected, request.Page, request.PageSize, cancellationToken);
    }
}
