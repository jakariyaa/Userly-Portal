using System.ComponentModel.DataAnnotations;

namespace Api.Common.Auth;

public class JwtOptions
{
    public const string SectionName = "Jwt";

    [Required, MinLength(32, ErrorMessage = "Jwt:Secret must be at least 32 characters.")]
    public string Secret { get; set; } = null!;

    [Required] public string Issuer { get; set; } = null!;
    [Required] public string Audience { get; set; } = null!;

    /// <summary>Access token lifetime (§2: 24h, no refresh tokens).</summary>
    public int LifetimeHours { get; set; } = 24;
}
