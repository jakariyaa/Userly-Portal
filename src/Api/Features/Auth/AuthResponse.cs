using Api.Features.Users;

namespace Api.Features.Auth;

public record AuthResponse(string Token, UserDto User);
