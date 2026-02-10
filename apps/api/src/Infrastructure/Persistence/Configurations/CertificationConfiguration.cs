using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using MovieWiki.Domain.Entities;

namespace MovieWiki.Infrastructure.Persistence.Configurations;

public class CertificationConfiguration : IEntityTypeConfiguration<Certification>
{
    public void Configure(EntityTypeBuilder<Certification> builder)
    {
        builder.HasKey(c => c.Id);

        builder.Property(c => c.System).HasMaxLength(50).IsRequired();
        builder.Property(c => c.Code).HasMaxLength(20).IsRequired();
        builder.Property(c => c.Description).HasMaxLength(500);
        builder.Property(c => c.CountryCode).HasMaxLength(10).IsRequired();

        builder.HasIndex(c => new { c.System, c.Code }).IsUnique();
    }
}
