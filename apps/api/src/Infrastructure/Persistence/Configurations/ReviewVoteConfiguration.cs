using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using MovieWiki.Domain.Entities;

namespace MovieWiki.Infrastructure.Persistence.Configurations;

public class ReviewVoteConfiguration : IEntityTypeConfiguration<ReviewVote>
{
    public void Configure(EntityTypeBuilder<ReviewVote> builder)
    {
        builder.HasKey(v => v.Id);

        builder.HasIndex(v => new { v.ReviewId, v.UserId }).IsUnique();
    }
}
