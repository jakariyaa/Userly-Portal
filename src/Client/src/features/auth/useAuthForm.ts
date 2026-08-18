import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { toast } from "sonner";
import { ApiError } from "@/lib/api";

/**
 * §6.3: server 400 → field errors; 401/403/409/other → form-level message + toast.
 * Returns the form-level message (or null when everything mapped to fields).
 */
export function applyApiError<T extends FieldValues>(
  err: unknown,
  setError: UseFormSetError<T>,
  knownFields: Path<T>[],
): string | null {
  if (!(err instanceof ApiError)) {
    const msg = "Something went wrong. Please try again.";
    toast.error(msg);
    return msg;
  }
  if (err.status === 400 && err.errors) {
    let mappedAny = false;
    for (const [field, messages] of Object.entries(err.errors)) {
      const key = (field.charAt(0).toLowerCase() + field.slice(1)) as Path<T>;
      if (knownFields.includes(key)) {
        setError(key, { type: "server", message: messages[0] });
        mappedAny = true;
      }
    }
    if (mappedAny) return null;
  }
  toast.error(err.detail);
  return err.detail;
}
