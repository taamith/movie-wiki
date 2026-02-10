using MediatR;
using Microsoft.EntityFrameworkCore;
using MovieWiki.Application.Admin.DTOs;
using MovieWiki.Application.Common.Interfaces;
using MovieWiki.Application.Common.Models;

namespace MovieWiki.Application.Admin.Users;

public record GetUsersQuery(string? Search, int Page = 1, int PageSize = 20) : IRequest<PaginatedList<AdminUserDto>>;

public class GetUsersQueryHandler : IRequestHandler<GetUsersQuery, PaginatedList<AdminUserDto>>
{
    private readonly IApplicationDbContext _db;

    public GetUsersQueryHandler(IApplicationDbContext db) => _db = db;

    public async Task<PaginatedList<AdminUserDto>> Handle(GetUsersQuery request, CancellationToken cancellationToken)
    {
        var query = _db.Users.AsQueryable();

        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var search = request.Search.ToLower();
            query = query.Where(u => u.Email.ToLower().Contains(search) || u.Name.ToLower().Contains(search));
        }

        var projected = query
            .OrderByDescending(u => u.CreatedAt)
            .Select(u => new AdminUserDto(
                u.Id,
                u.Email,
                u.Name,
                u.Role.ToString(),
                u.Status.ToString(),
                u.SpoilerSafeMode,
                u.Reviews.Count(r => !r.IsDeleted),
                u.Reports.Count,
                u.CreatedAt,
                u.UpdatedAt
            ));

        return await PaginatedList<AdminUserDto>.CreateAsync(projected, request.Page, request.PageSize, cancellationToken);
    }
}
