using Api.Domain;

namespace Api.Common.Auth;

/// <summary>
/// The caller as loaded by <see cref="Api.Common.Middleware.UserStatusMiddleware"/> for this request,
/// so endpoints don't have to query the user again.
/// </summary>
public interface ICurrentUser
{
    bool IsLoaded { get; }
    Guid Id { get; }
    UserStatus Status { get; }
}

public class CurrentUser : ICurrentUser
{
    public bool IsLoaded { get; private set; }
    public Guid Id { get; private set; }
    public UserStatus Status { get; private set; }

    public void Set(Guid id, UserStatus status)
    {
        Id = id;
        Status = status;
        IsLoaded = true;
    }
}
