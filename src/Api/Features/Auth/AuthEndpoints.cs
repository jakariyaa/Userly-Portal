using System.Security.Cryptography;
using System.Text.Json;
using Api.Common.Auth;
using Api.Common.Errors;
using Api.Data;
using Api.Domain;
using Api.Features.Users;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace Api.Features.Auth;

public static class AuthEndpoints
{
    private static readonly TimeSpan VerificationTokenLifetime = TimeSpan.FromHours(24);

    public static RouteGroupBuilder MapAuthEndpoints(this RouteGroupBuilder group)
    {
        group.MapPost("/register", Register).AddEndpointFilter<ValidationFilter<RegisterRequest>>();
        group.MapPost("/login", Login).AddEndpointFilter<ValidationFilter<LoginRequest>>();
        group.MapGet("/verify", Verify);
        return group;
    }

    /// <summary>§5.1: one transaction: user → verification token (hash) → outbox message. Commit, issue JWT, 201.</summary>
    private static async Task<IResult> Register(
        RegisterRequest req,
        AppDbContext db,
        IPasswordHasher<User> hasher,
        JwtTokenService jwt,
        CancellationToken ct)
    {
        var user = new User
        {
            Id = Guid.NewGuid(),
            Name = req.Name.Trim(),
            Title = NullIfEmpty(req.Title),
            Company = NullIfEmpty(req.Company),
            Email = req.Email.Trim(),
            Status = UserStatus.Unverified,
            EmailVerified = false,
            CreatedAt = DateTimeOffset.UtcNow,
        };
        user.PasswordHash = hasher.HashPassword(user, req.Password);

        var rawToken = CreateRawToken();
        var token = new EmailVerificationToken
        {
            TokenHash = Hash(rawToken),
            UserId = user.Id,
            ExpiresAt = DateTimeOffset.UtcNow.Add(VerificationTokenLifetime),
        };

        var outbox = new OutboxMessage
        {
            Id = Guid.NewGuid(),
            Type = OutboxMessage.Types.VerificationEmail,
            Payload = JsonSerializer.Serialize(new { userId = user.Id, email = user.Email, name = user.Name, rawToken }),
            CreatedAt = DateTimeOffset.UtcNow,
        };

        // SaveChanges wraps all three inserts in a single transaction; an explicit one makes the intent visible.
        await using var tx = await db.Database.BeginTransactionAsync(ct);
        try
        {
            db.Users.Add(user);
            db.EmailVerificationTokens.Add(token);
            db.OutboxMessages.Add(outbox);
            await db.SaveChangesAsync(ct);
            await tx.CommitAsync(ct);
        }
        catch (DbUpdateException ex) when (ex.IsUniqueViolation())
        {
            // The DB index is the source of truth; we only translate its failure into a friendly 409.
            return ProblemDetailsExtensions.Problem(StatusCodes.Status409Conflict, "An account with this email already exists.");
        }

        return Results.Created("/api/users/me", new AuthResponse(jwt.CreateToken(user), UserDto.From(user)));
    }

    private static async Task<IResult> Login(
        LoginRequest req,
        AppDbContext db,
        IPasswordHasher<User> hasher,
        JwtTokenService jwt,
        CancellationToken ct)
    {
        // citext column → case-insensitive equality.
        var user = await db.Users.FirstOrDefaultAsync(u => u.Email == req.Email.Trim(), ct);
        if (user is null)
            return ProblemDetailsExtensions.Problem(StatusCodes.Status401Unauthorized, "Invalid email or password.");

        var verified = hasher.VerifyHashedPassword(user, user.PasswordHash, req.Password);
        if (verified == PasswordVerificationResult.Failed)
            return ProblemDetailsExtensions.Problem(StatusCodes.Status401Unauthorized, "Invalid email or password.");

        if (user.Status == UserStatus.Blocked)
            return ProblemDetailsExtensions.Problem(StatusCodes.Status403Forbidden, "Your account is blocked.");

        var now = DateTimeOffset.UtcNow;
        user.LastLoginAt = now;
        user.LastActivityAt = now;
        if (verified == PasswordVerificationResult.SuccessRehashNeeded)
            user.PasswordHash = hasher.HashPassword(user, req.Password);
        await db.SaveChangesAsync(ct);
        await ActivityRecorder.RecordHitAsync(db, user.Id, ct);

        return Results.Ok(new AuthResponse(jwt.CreateToken(user), UserDto.From(user)));
    }

    /// <summary>§1.2: single-use, expiring link. Unverified → Active; Blocked stays Blocked.</summary>
    private static async Task<IResult> Verify(string? token, AppDbContext db, CancellationToken ct)
    {
        const string invalid = "This verification link is invalid or has expired.";
        if (string.IsNullOrWhiteSpace(token))
            return ProblemDetailsExtensions.Problem(StatusCodes.Status400BadRequest, invalid);

        var hash = Hash(token);
        var record = await db.EmailVerificationTokens
            .Include(t => t.User)
            .FirstOrDefaultAsync(t => t.TokenHash == hash, ct);

        if (record is null)
            return ProblemDetailsExtensions.Problem(StatusCodes.Status400BadRequest, invalid);

        if (record.ExpiresAt < DateTimeOffset.UtcNow)
        {
            db.EmailVerificationTokens.Remove(record);
            await db.SaveChangesAsync(ct);
            return ProblemDetailsExtensions.Problem(StatusCodes.Status400BadRequest, invalid);
        }

        var user = record.User;
        user.EmailVerified = true;
        if (user.Status == UserStatus.Unverified)
            user.Status = UserStatus.Active;

        db.EmailVerificationTokens.Remove(record); // single use
        await db.SaveChangesAsync(ct);

        return Results.Ok(new { status = user.Status.ToString() });
    }

    private static string? NullIfEmpty(string? s) => string.IsNullOrWhiteSpace(s) ? null : s.Trim();

    private static string CreateRawToken() =>
        Convert.ToHexStringLower(RandomNumberGenerator.GetBytes(32));

    public static string Hash(string raw) =>
        Convert.ToHexStringLower(SHA256.HashData(System.Text.Encoding.UTF8.GetBytes(raw)));
}
