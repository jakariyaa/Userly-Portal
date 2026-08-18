export function FieldError({ message, id }: { message?: string; id?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="text-destructive text-xs mt-1" role="alert">
      {message}
    </p>
  );
}
