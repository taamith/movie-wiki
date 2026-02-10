using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using MovieWiki.Domain.Entities;

namespace MovieWiki.Infrastructure.Persistence.Configurations;

public class ReviewConfiguration : IEntityTypeConfiguration<Review>
{
    public void Configure(EntityTypeBuilder<Review> builder)
    {
        builder.HasKey(r => r.Id);

        builder.Property(r => r.MovieId).HasMaxLength(50).IsRequired();
        builder.Property(r => r.Title).HasMaxLength(300).IsRequired();
        builder.Property(r => r.Body).HasMaxLength(10000).IsRequired();
        builder.Property(r => r.Rating).IsRequired();

        builder.HasIndex(r => r.MovieId);
        builder.HasIndex(r => r.UserId);
        builder.HasIndex(r => new { r.MovieId, r.UserId }).IsUnique()
            .HasFilter("[IsDeleted] = 0");

        builder.HasMany(r => r.Comments)
            .WithOne(c => c.Review)
            .HasForeignKey(c => c.ReviewId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasMany(r => r.Votes)
            .WithOne(v => v.Review)
            .HasForeignKey(v => v.ReviewId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
