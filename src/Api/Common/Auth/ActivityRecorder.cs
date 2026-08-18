using Api.Data;
using Microsoft.EntityFrameworkCore;

namespace Api.Common.Auth;

public static class ActivityRecorder
{
    /// <summary>Upsert one hit into today's UTC bucket for the user (single statement).</summary>
    public static Task RecordHitAsync(AppDbContext db, Guid userId, CancellationToken ct)
    {
        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        return db.Database.ExecuteSqlAsync($"""
            INSERT INTO user_activity_days (user_id, day, hits)
            VALUES ({userId}, {today}, 1)
            ON CONFLICT (user_id, day) DO UPDATE SET hits = user_activity_days.hits + 1
            """, ct);
    }
}
