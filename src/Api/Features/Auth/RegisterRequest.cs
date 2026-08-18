namespace Api.Features.Auth;

public record RegisterRequest(string Name, string Email, string Password, string? Title = null, string? Company = null);
