namespace Api.Domain;

public class User
{
    public Guid Id { get; set; }
    public string Name { get; set; } = null!;
    public string? Title { get; set; }
    public string? Company { get; set; }
    public string Email { get; set; } = null!;
    public string PasswordHash { get; set; } = null!;
    public UserStatus Status { get; set; }
    public bool EmailVerified { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset? LastLoginAt { get; set; }
    public DateTimeOffset? LastActivityAt { get; set; }
}
