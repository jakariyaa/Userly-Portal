using System.Net;

namespace Api.Features.Email;

public static class EmailTemplates
{
    public const string VerificationSubject = "Confirm your email address";

    public static string Verification(string name, string link)
    {
        var safeName = WebUtility.HtmlEncode(name);
        var safeLink = WebUtility.HtmlEncode(link);
        return $"""
            <!doctype html>
            <html>
              <body style="font-family: -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif; color: #171717; line-height: 1.5;">
                <p>Hi {safeName},</p>
                <p>Thanks for registering. Please confirm your email address by clicking the link below. This link expires in 24 hours.</p>
                <p><a href="{safeLink}" style="display:inline-block;padding:10px 16px;background:#171717;color:#ffffff;text-decoration:none;border-radius:6px;">Confirm email</a></p>
                <p style="color:#737373;font-size:13px;">If the button doesn't work, copy this URL into your browser:<br>{safeLink}</p>
                <p style="color:#737373;font-size:13px;">If you didn't create an account, you can ignore this email.</p>
              </body>
            </html>
            """;
    }
}
