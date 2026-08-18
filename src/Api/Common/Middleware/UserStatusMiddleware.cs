using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Api.Common.Auth;
using Api.Data;
using Api.Domain;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Api.Common.Middleware;

/// <summary>
/// §5.3: after authentication, re-check the caller in the database on every /api request except /api/auth.
/// Missing or Blocked → 401 and stop. Otherwise throttle-update last_activity_at (≤ once / 60 s)
/// and expose the caller via <see cref="ICurrentUser"/>.
/// </summary>
public class UserStatusMiddleware(RequestDelegate next, ILogger<UserStatusMiddleware> logger)
{
    private static readonly TimeSpan ActivityThrottle = TimeSpan.FromSeconds(60);

    public async Task InvokeAsync(HttpContext context, AppDbContext db, CurrentUser currentUser)
    {
        var path = context.Request.Path;
        if (!path.StartsWithSegments("/api") || path.StartsWithSegments("/api/auth"))
        {
            await next(context);
            return;
        }

        if (context.User.Identity?.IsAuthenticated == true)
        {
            var sub = context.User.FindFirstValue(JwtRegisteredClaimNames.Sub)
                      ?? context.User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (!Guid.TryParse(sub, out var userId))
            {
                await WriteSessionInvalid(context);
                return;
            }

            var row = await db.Users
                .AsNoTracking()
                .Where(u => u.Id == userId)
                .Select(u => new { u.Id, u.Status, u.LastActivityAt })
                .FirstOrDefaultAsync(context.RequestAborted);

            if (row is null || row.Status == UserStatus.Blocked)
            {
                logger.LogInformation("Rejecting request for user {UserId}: {Reason}", userId, row is null ? "not found" : "blocked");
                await WriteSessionInvalid(context);
                return;
            }

            var now = DateTimeOffset.UtcNow;
            if (row.LastActivityAt is null || now - row.LastActivityAt.Value > ActivityThrottle)
            {
                await db.Users
                    .Where(u => u.Id == userId)
                    .ExecuteUpdateAsync(s => s.SetProperty(u => u.LastActivityAt, now), context.RequestAborted);
                await ActivityRecorder.RecordHitAsync(db, userId, context.RequestAborted);
            }

            currentUser.Set(row.Id, row.Status);
        }

        await next(context);
    }

    private static async Task WriteSessionInvalid(HttpContext context)
    {
        context.Response.StatusCode = StatusCodes.Status401Unauthorized;
        context.Response.ContentType = "application/problem+json";
        await context.Response.WriteAsJsonAsync(new ProblemDetails
        {
            Status = 401,
            Title = "Unauthorized",
            Detail = "Your session is no longer valid.",
        });
    }
}
