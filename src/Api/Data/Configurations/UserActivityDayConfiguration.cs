using Api.Domain;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Api.Data.Configurations;

public class UserActivityDayConfiguration : IEntityTypeConfiguration<UserActivityDay>
{
    public void Configure(EntityTypeBuilder<UserActivityDay> builder)
    {
        builder.ToTable("user_activity_days");
        builder.HasKey(a => new { a.UserId, a.Day });
        builder.Property(a => a.Day).HasColumnType("date");
        builder.HasOne<User>().WithMany().HasForeignKey(a => a.UserId).OnDelete(DeleteBehavior.Cascade);
    }
}
