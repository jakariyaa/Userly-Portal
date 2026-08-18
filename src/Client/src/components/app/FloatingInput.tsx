import * as React from "react";
import { cn } from "@/lib/utils";

type Props = React.ComponentProps<"input"> & {
  label: string;
  icon?: React.ReactNode;
  error?: boolean;
};

/** Bordered field with the label inside the top-left corner and an optional trailing icon (reference login form). */
export const FloatingInput = React.forwardRef<HTMLInputElement, Props>(function FloatingInput(
  { label, icon, error, className, id, ...props },
  ref,
) {
  const autoId = React.useId();
  const inputId = id ?? autoId;
  return (
    <label
      htmlFor={inputId}
      className={cn(
        "block rounded-md border bg-background px-3 pt-1.5 pb-1.5 cursor-text",
        "focus-within:border-ring focus-within:ring-ring/40 focus-within:ring-[3px]",
        error && "border-destructive",
        className,
      )}
    >
      <span className="block text-[11px] leading-none text-muted-foreground">{label}</span>
      <span className="flex items-center gap-2">
        <input
          ref={ref}
          id={inputId}
          className="mt-1 w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-muted-foreground/60"
          {...props}
        />
        {icon && <span className="text-muted-foreground shrink-0 [&_svg]:size-4">{icon}</span>}
      </span>
    </label>
  );
});
