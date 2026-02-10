using MediatR;
using Microsoft.EntityFrameworkCore;
using MovieWiki.Application.Admin.DTOs;
using MovieWiki.Application.Common.Interfaces;
using MovieWiki.Application.Common.Models;

namespace MovieWiki.Application.Admin.AuditLogs;

public record GetAuditLogsQuery(
    string? ActionType = null,
    string? EntityType = null,
    DateTime? From = null,
    DateTime? To = null,
    int Page = 1,
    int PageSize = 20
) : IRequest<PaginatedList<AuditLogDto>>;

public class GetAuditLogsQueryHandler : IRequestHandler<GetAuditLogsQuery, PaginatedList<AuditLogDto>>
{
    private readonly IApplicationDbContext _db;

    public GetAuditLogsQueryHandler(IApplicationDbContext db) => _db = db;

    public async Task<PaginatedList<AuditLogDto>> Handle(GetAuditLogsQuery request, CancellationToken cancellationToken)
    {
        var query = _db.AuditLogs.AsQueryable();

        if (!string.IsNullOrWhiteSpace(request.ActionType))
            query = query.Where(a => a.ActionType == request.ActionType);

        if (!string.IsNullOrWhiteSpace(request.EntityType))
            query = query.Where(a => a.EntityType == request.EntityType);

        if (request.From.HasValue)
            query = query.Where(a => a.Timestamp >= request.From.Value);

        if (request.To.HasValue)
            query = query.Where(a => a.Timestamp <= request.To.Value);

        var projected = query
            .OrderByDescending(a => a.Timestamp)
            .Join(
                _db.Users,
                a => a.ActorUserId,
                u => u.Id,
                (a, u) => new AuditLogDto(
                    a.Id,
                    a.ActorUserId,
                    u.Name,
                    a.ActionType,
                    a.EntityType,
                    a.EntityId,
                    a.Metadata,
                    a.Timestamp
                ));

        return await PaginatedList<AuditLogDto>.CreateAsync(projected, request.Page, request.PageSize, cancellationToken);
    }
}
