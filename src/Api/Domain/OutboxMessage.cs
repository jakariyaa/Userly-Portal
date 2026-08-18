namespace Api.Domain;

public class OutboxMessage
{
    public Guid Id { get; set; }
    public string Type { get; set; } = null!;
    /// <summary>jsonb payload, e.g. { "userId", "email", "name", "rawToken" }.</summary>
    public string Payload { get; set; } = null!;
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset? ProcessedAt { get; set; }
    public int Attempts { get; set; }
    public string? LastError { get; set; }

    public static class Types
    {
        public const string VerificationEmail = "VerificationEmail";
    }
}
