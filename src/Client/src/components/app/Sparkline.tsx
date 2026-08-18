import { cn } from "@/lib/utils";

/** Bar sparkline of per-day activity (oldest → newest). Height scales to the row max; zero days render a faint stub. */
export function Sparkline({ data, className, muted = false }: { data: number[]; className?: string; muted?: boolean }) {
  const max = Math.max(1, ...data);
  return (
    <div
      className={cn("flex items-end gap-[3px] h-4", className)}
      role="img"
      aria-label={`Activity over the last ${data.length} days: ${data.join(", ")}`}
      title={data.join(" · ")}
    >
      {data.map((v, i) => (
        <span
          key={i}
          className={cn("w-[7px] rounded-[1px]", v === 0 ? "bg-primary/15" : muted ? "bg-muted-foreground/50" : "bg-primary/80")}
          style={{ height: v === 0 ? 3 : Math.max(4, Math.round((v / max) * 16)) }}
        />
      ))}
    </div>
  );
}
