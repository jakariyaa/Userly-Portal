using System.Net.Http.Json;
using Microsoft.Extensions.Options;

namespace Api.Features.Email;

/// <summary>§5.4: POST https://api.brevo.com/v3/smtp/email with header api-key. Typed client with standard resilience handler.</summary>
public class BrevoEmailSender(HttpClient http, IOptions<BrevoOptions> options) : IEmailSender
{
    private readonly BrevoOptions _opt = options.Value;

    public async Task SendAsync(string toEmail, string toName, string subject, string htmlContent, CancellationToken ct)
    {
        var body = new
        {
            sender = new { name = _opt.SenderName, email = _opt.SenderEmail },
            to = new[] { new { email = toEmail, name = toName } },
            subject,
            htmlContent,
        };

        using var response = await http.PostAsJsonAsync("smtp/email", body, ct);
        if (!response.IsSuccessStatusCode)
        {
            var text = await response.Content.ReadAsStringAsync(ct);
            throw new HttpRequestException($"Brevo returned {(int)response.StatusCode}: {text}");
        }
    }
}
