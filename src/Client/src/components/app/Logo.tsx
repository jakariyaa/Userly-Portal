import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("font-semibold tracking-tight text-foreground select-none", className)} aria-label="Userly Portal">
      Userly Portal
    </span>
  );
}
