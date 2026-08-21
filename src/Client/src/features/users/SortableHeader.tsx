import type { Column } from "@tanstack/react-table";
import { ArrowDown, ArrowUp } from "lucide-react";
import type { UserDto } from "./usersApi";
import { usersTableFeatures } from "./tableConfig";

export function SortableHeader({
  label,
  column,
}: {
  label: string;
  column: Column<typeof usersTableFeatures, UserDto>;
}) {
  const sorted = column.getIsSorted();
  return (
    <button
      type="button"
      onClick={() => column.toggleSorting(sorted === "asc")}
      className="inline-flex h-8 items-center gap-1 rounded px-1 -mx-1 font-semibold hover:bg-accent"
      aria-label={`Sort by ${label}`}
    >
      {label}
      {sorted === "asc" && <ArrowUp className="size-3.5 text-muted-foreground" />}
      {sorted === "desc" && <ArrowDown className="size-3.5 text-muted-foreground" />}
    </button>
  );
}
