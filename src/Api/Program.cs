// Phase 1 scaffold. Data layer, auth, users, outbox and SPA hosting are wired in later phases per the master prompt §5.5.
var builder = WebApplication.CreateBuilder(args);

builder.Services.AddProblemDetails();
builder.Services.AddHealthChecks();

var app = builder.Build();

app.UseExceptionHandler();
app.UseStatusCodePages();

app.MapHealthChecks("/health");

// SPA fallback must stay after all API mappings (added in later phases).
app.UseDefaultFiles();
app.UseStaticFiles();
app.MapFallbackToFile("index.html");

app.Run();
