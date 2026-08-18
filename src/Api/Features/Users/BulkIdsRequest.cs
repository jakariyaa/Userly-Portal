using FluentValidation;

namespace Api.Features.Users;

public record BulkIdsRequest(Guid[] Ids);

public record BulkResult(int Affected, bool SelfAffected);

public class BulkIdsRequestValidator : AbstractValidator<BulkIdsRequest>
{
    public BulkIdsRequestValidator()
    {
        RuleFor(x => x.Ids).NotNull().WithMessage("Select at least one user.")
            .Must(ids => ids.Length > 0).WithMessage("Select at least one user.");
    }
}
