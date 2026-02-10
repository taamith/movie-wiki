using Microsoft.EntityFrameworkCore;
using MovieWiki.Domain.Entities;

namespace MovieWiki.Application.Common.Interfaces;

public interface IApplicationDbContext
{
    DbSet<User> Users { get; }
    DbSet<RefreshToken> RefreshTokens { get; }
    DbSet<Genre> Genres { get; }
    DbSet<Language> Languages { get; }
    DbSet<Country> Countries { get; }
    DbSet<Certification> Certifications { get; }
    DbSet<ReportReason> ReportReasons { get; }
    DbSet<Review> Reviews { get; }
    DbSet<ReviewComment> ReviewComments { get; }
    DbSet<ReviewVote> ReviewVotes { get; }
    DbSet<Report> Reports { get; }
    DbSet<AuditLog> AuditLogs { get; }
    DbSet<CachedMovie> CachedMovies { get; }

    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}
