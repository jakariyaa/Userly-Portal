using Api.Common.Auth;
using Api.Common.Errors;
using Api.Data;
using Api.Domain;
using Microsoft.EntityFrameworkCore;

namespace Api.Features.Users;

public static class UserEndpoints
{
    public static RouteGroupBuilder MapUserEndpoints(this RouteGroupBuilder group)
    {
        group.MapGet("", GetAll);
        group.MapGet("/me", Me);
        group.MapPost("/block", Block).AddEndpointFilter<ValidationFilter<BulkIdsRequest>>();
        group.MapPost("/unblock", Unblock).AddEndpointFilter<ValidationFilter<BulkIdsRequest>>();
        group.MapPost("/delete", Delete).AddEndpointFilter<ValidationFilter<BulkIdsRequest>>();
        group.MapPost("/delete-unverified", DeleteUnverified);
        return group;
    }

    /// <summary>§5.2: default server-side order — last login desc (nulls last), then registered desc.</summary>
    private static async Task<IResult> GetAll(AppDbContext db, CancellationToken ct)
    {
        var users = await db.Users
            .AsNoTracking()
            .OrderByDescending(u => u.LastActivityAt.HasValue)   // NULLS LAST
            .ThenByDescending(u => u.LastActivityAt)
            .ThenByDescending(u => u.LastLoginAt)
            .ThenByDescending(u => u.CreatedAt)
            .ToListAsync(ct);

        // Sparkline data: hits per day for the last N days, oldest first.
        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var since = today.AddDays(-(UserDto.ActivityDays - 1));
        var activity = await db.UserActivityDays
            .AsNoTracking()
            .Where(a => a.Day >= since)
            .ToListAsync(ct);
        var byUser = activity.ToLookup(a => a.UserId);

        var result = users.Select(u =>
        {
            var series = new int[UserDto.ActivityDays];
            foreach (var a in byUser[u.Id])
                series[a.Day.DayNumber - since.DayNumber] = a.Hits;
            return UserDto.From(u, series);
        });
        return Results.Ok(result);
    }

    private static async Task<IResult> Me(ICurrentUser current, AppDbContext db, CancellationToken ct)
    {
        var user = await db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == current.Id, ct);
        return user is null
            ? ProblemDetailsExtensions.Problem(StatusCodes.Status401Unauthorized, "Your session is no longer valid.")
            : Results.Ok(UserDto.From(user));
    }

    private static async Task<IResult> Block(BulkIdsRequest req, ICurrentUser current, AppDbContext db, CancellationToken ct)
    {
        var affected = await db.Users
            .Where(u => req.Ids.Contains(u.Id))
            .ExecuteUpdateAsync(s => s.SetProperty(u => u.Status, UserStatus.Blocked), ct);
        return Results.Ok(new BulkResult(affected, req.Ids.Contains(current.Id)));
    }

    private static async Task<IResult> Unblock(BulkIdsRequest req, ICurrentUser current, AppDbContext db, CancellationToken ct)
    {
        // Unblocking restores Active; a previously-unverified user who was blocked becomes Active as well
        // (conventional choice — the spec does not define an unverified+blocked distinction).
        var affected = await db.Users
            .Where(u => req.Ids.Contains(u.Id) && u.Status == UserStatus.Blocked)
            .ExecuteUpdateAsync(s => s.SetProperty(u => u.Status, UserStatus.Active), ct);
        return Results.Ok(new BulkResult(affected, req.Ids.Contains(current.Id)));
    }

    /// <summary>§0.4: physical delete, single statement. Verification tokens cascade.</summary>
    private static async Task<IResult> Delete(BulkIdsRequest req, ICurrentUser current, AppDbContext db, CancellationToken ct)
    {
        var affected = await db.Users
            .Where(u => req.Ids.Contains(u.Id))
            .ExecuteDeleteAsync(ct);
        return Results.Ok(new BulkResult(affected, req.Ids.Contains(current.Id)));
    }

    private static async Task<IResult> DeleteUnverified(ICurrentUser current, AppDbContext db, CancellationToken ct)
    {
        var selfAffected = current.Status == UserStatus.Unverified;
        var affected = await db.Users
            .Where(u => u.Status == UserStatus.Unverified)
            .ExecuteDeleteAsync(ct);
        return Results.Ok(new BulkResult(affected, selfAffected));
    }
}
