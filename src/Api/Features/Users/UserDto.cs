using Api.Domain;

namespace Api.Features.Users;

public record UserDto(
    Guid Id,
    string Name,
    string Email,
    string Status,
    DateTimeOffset CreatedAt,
    DateTimeOffset? LastLoginAt,
    DateTimeOffset? LastActivityAt)
{
    public static UserDto From(User u) =>
        new(u.Id, u.Name, u.Email, u.Status.ToString(), u.CreatedAt, u.LastLoginAt, u.LastActivityAt);
}
