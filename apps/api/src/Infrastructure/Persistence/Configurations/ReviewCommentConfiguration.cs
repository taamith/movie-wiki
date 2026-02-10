using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using MovieWiki.Domain.Entities;

namespace MovieWiki.Infrastructure.Persistence.Configurations;

public class ReviewCommentConfiguration : IEntityTypeConfiguration<ReviewComment>
{
    public void Configure(EntityTypeBuilder<ReviewComment> builder)
    {
        builder.HasKey(c => c.Id);

        builder.Property(c => c.Body).HasMaxLength(2000).IsRequired();

        builder.HasIndex(c => c.ReviewId);
        builder.HasIndex(c => c.UserId);
    }
}
