using Api.Domain;

namespace Api.Features.Users;

public record UserDto(
    Guid Id,
    string Name,
    string? Title,
    string? Company,
    string Email,
    string Status,
    bool EmailVerified,
    DateTimeOffset CreatedAt,
    DateTimeOffset? LastLoginAt,
    DateTimeOffset? LastActivityAt,
    // Hits per UTC day for the last ActivityDays days, oldest first.
    int[] Activity)
{
    public const int ActivityDays = 8;

    public static UserDto From(User u, int[]? activity = null) =>
        new(u.Id, u.Name, u.Title, u.Company, u.Email, u.Status.ToString(), u.EmailVerified, u.CreatedAt, u.LastLoginAt, u.LastActivityAt,
            activity ?? new int[ActivityDays]);
}
