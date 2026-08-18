using Api.Domain;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Api.Data.Configurations;

public class UserConfiguration : IEntityTypeConfiguration<User>
{
    public void Configure(EntityTypeBuilder<User> builder)
    {
        builder.ToTable("users");
        builder.HasKey(u => u.Id);
        builder.Property(u => u.Id).HasDefaultValueSql("gen_random_uuid()");
        builder.Property(u => u.Name).HasMaxLength(100).IsRequired();
        builder.Property(u => u.Title).HasMaxLength(100);
        builder.Property(u => u.Company).HasMaxLength(100);

        // Case-insensitive uniqueness is enforced by the database, never by application code (§0.5).
        builder.Property(u => u.Email).HasColumnType("citext").IsRequired();
        builder.HasIndex(u => u.Email).IsUnique().HasDatabaseName("ix_users_email");

        builder.Property(u => u.PasswordHash).IsRequired();
        builder.Property(u => u.Status).HasConversion<short>().HasColumnType("smallint").IsRequired();
        builder.Property(u => u.CreatedAt).HasDefaultValueSql("now()");
    }
}
