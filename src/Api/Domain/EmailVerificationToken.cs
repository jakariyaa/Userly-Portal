namespace Api.Domain;

public class EmailVerificationToken
{
    /// <summary>SHA-256 (hex) of the raw token; the raw token exists only in the email link.</summary>
    public string TokenHash { get; set; } = null!;
    public Guid UserId { get; set; }
    public User User { get; set; } = null!;
    public DateTimeOffset ExpiresAt { get; set; }
}
