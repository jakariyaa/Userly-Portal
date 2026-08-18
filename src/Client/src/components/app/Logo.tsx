import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("font-black tracking-[0.2em] text-primary uppercase select-none", className)} aria-label="The App">
      The App
    </span>
  );
}
