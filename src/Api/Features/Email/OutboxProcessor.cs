using System.Text.Json;
using Api.Data;
using Api.Domain;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace Api.Features.Email;

/// <summary>
/// §5.4: every 5 s, claim up to 20 unprocessed rows (attempts &lt; 5) with FOR UPDATE SKIP LOCKED,
/// send each, mark processed or record the failure.
/// </summary>
public class OutboxProcessor(
    IServiceScopeFactory scopeFactory,
    IOptions<AppOptions> appOptions,
    ILogger<OutboxProcessor> logger) : BackgroundService
{
    private static readonly TimeSpan Interval = TimeSpan.FromSeconds(5);
    private const int BatchSize = 20;
    private const int MaxAttempts = 5;

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        logger.LogInformation("Outbox processor started");
        using var timer = new PeriodicTimer(Interval);
        do
        {
            try
            {
                await ProcessBatchAsync(stoppingToken);
            }
            catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
            {
                break;
            }
            catch (Exception ex)
            {
                logger.LogError(ex, "Outbox batch failed");
            }
        } while (await timer.WaitForNextTickAsync(stoppingToken));
    }

    private async Task ProcessBatchAsync(CancellationToken ct)
    {
        using var scope = scopeFactory.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var sender = scope.ServiceProvider.GetRequiredService<IEmailSender>();

        await using var tx = await db.Database.BeginTransactionAsync(ct);

        var messages = await db.OutboxMessages
            .FromSqlRaw("""
                SELECT * FROM outbox_messages
                WHERE processed_at IS NULL AND attempts < {0}
                ORDER BY created_at
                LIMIT {1}
                FOR UPDATE SKIP LOCKED
                """, MaxAttempts, BatchSize)
            .ToListAsync(ct);

        if (messages.Count == 0)
        {
            await tx.RollbackAsync(ct);
            return;
        }

        foreach (var message in messages)
        {
            try
            {
                await HandleAsync(message, sender, ct);
                message.ProcessedAt = DateTimeOffset.UtcNow;
                message.LastError = null;
                logger.LogInformation("Outbox message {Id} ({Type}) sent", message.Id, message.Type);
            }
            catch (Exception ex) when (ex is not OperationCanceledException)
            {
                message.Attempts++;
                message.LastError = Truncate(ex.Message, 2000);
                logger.LogWarning(ex, "Outbox message {Id} failed (attempt {Attempts})", message.Id, message.Attempts);
            }
        }

        await db.SaveChangesAsync(ct);
        await tx.CommitAsync(ct);
    }

    private async Task HandleAsync(OutboxMessage message, IEmailSender sender, CancellationToken ct)
    {
        switch (message.Type)
        {
            case OutboxMessage.Types.VerificationEmail:
            {
                var payload = JsonSerializer.Deserialize<VerificationPayload>(message.Payload, JsonOpts)
                              ?? throw new InvalidOperationException("Empty payload");
                var link = $"{appOptions.Value.BaseUrl.TrimEnd('/')}/verify?token={Uri.EscapeDataString(payload.RawToken)}";
                await sender.SendAsync(payload.Email, payload.Name, EmailTemplates.VerificationSubject,
                    EmailTemplates.Verification(payload.Name, link), ct);
                break;
            }
            default:
                throw new InvalidOperationException($"Unknown outbox message type '{message.Type}'");
        }
    }

    private static readonly JsonSerializerOptions JsonOpts = new(JsonSerializerDefaults.Web);

    private record VerificationPayload(Guid UserId, string Email, string Name, string RawToken);

    private static string Truncate(string s, int max) => s.Length <= max ? s : s[..max];
}
