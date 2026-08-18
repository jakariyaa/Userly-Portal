using System.ComponentModel.DataAnnotations;

namespace Api.Features.Email;

public class BrevoOptions
{
    public const string SectionName = "Brevo";

    [Required] public string ApiKey { get; set; } = null!;
    [Required, EmailAddress] public string SenderEmail { get; set; } = null!;
    [Required] public string SenderName { get; set; } = null!;
}

public class AppOptions
{
    public const string SectionName = "App";

    /// <summary>Public base URL used to build links in emails, e.g. https://your-service.onrender.com</summary>
    [Required, Url] public string BaseUrl { get; set; } = null!;
}
