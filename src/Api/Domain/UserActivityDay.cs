namespace Api.Domain;

/// <summary>One row per user per UTC day; <see cref="Hits"/> is bumped by the status middleware (throttled) and on login.</summary>
public class UserActivityDay
{
    public Guid UserId { get; set; }
    public DateOnly Day { get; set; }
    public int Hits { get; set; }
}
