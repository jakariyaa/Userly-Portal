using FluentValidation;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace Api.Common.Errors;

public static class ProblemDetailsExtensions
{
    /// <summary>RFC 7807 problem response with a human-readable <c>detail</c>.</summary>
    public static IResult Problem(int status, string detail, string? title = null) =>
        Results.Problem(detail: detail, statusCode: status, title: title ?? ReasonPhrase(status));

    public static bool IsUniqueViolation(this DbUpdateException ex) =>
        ex.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation };

    private static string ReasonPhrase(int status) => status switch
    {
        400 => "Bad Request",
        401 => "Unauthorized",
        403 => "Forbidden",
        404 => "Not Found",
        409 => "Conflict",
        _ => "Error",
    };
}

/// <summary>Endpoint filter: validates the first argument of type <typeparamref name="T"/> and returns 400 ProblemDetails.</summary>
public class ValidationFilter<T> : IEndpointFilter where T : class
{
    public async ValueTask<object?> InvokeAsync(EndpointFilterInvocationContext context, EndpointFilterDelegate next)
    {
        var validator = context.HttpContext.RequestServices.GetService<IValidator<T>>();
        var arg = context.Arguments.OfType<T>().FirstOrDefault();
        if (validator is null || arg is null)
            return await next(context);

        var result = await validator.ValidateAsync(arg, context.HttpContext.RequestAborted);
        if (result.IsValid)
            return await next(context);

        var errors = result.Errors
            .GroupBy(e => char.ToLowerInvariant(e.PropertyName[0]) + e.PropertyName[1..])
            .ToDictionary(g => g.Key, g => g.Select(e => e.ErrorMessage).ToArray());

        return Results.ValidationProblem(errors, detail: "One or more validation errors occurred.");
    }
}
