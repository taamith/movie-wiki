using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using MovieWiki.Domain.Entities;

namespace MovieWiki.Infrastructure.Persistence.Configurations;

public class CachedMovieConfiguration : IEntityTypeConfiguration<CachedMovie>
{
    public void Configure(EntityTypeBuilder<CachedMovie> builder)
    {
        builder.HasKey(m => m.Id);

        builder.Property(m => m.Id).HasMaxLength(50);
        builder.Property(m => m.Title).HasMaxLength(500).IsRequired();
        builder.Property(m => m.OriginalTitle).HasMaxLength(500);
        builder.Property(m => m.Synopsis).HasMaxLength(5000);
        builder.Property(m => m.PosterUrl).HasMaxLength(1000);
        builder.Property(m => m.BackdropUrl).HasMaxLength(1000);
        builder.Property(m => m.TrailerUrl).HasMaxLength(1000);
        builder.Property(m => m.GenresJson).HasMaxLength(2000);
        builder.Property(m => m.LanguagesJson).HasMaxLength(1000);
        builder.Property(m => m.CountryCode).HasMaxLength(10);
        builder.Property(m => m.CertificationCode).HasMaxLength(20);
        builder.Property(m => m.KeywordsJson).HasMaxLength(2000);
        builder.Property(m => m.CastJson).HasMaxLength(5000);
        builder.Property(m => m.CrewJson).HasMaxLength(5000);

        builder.HasIndex(m => m.ExpiresAt);
    }
}
