import type { ColumnDef } from "@tanstack/react-table";
import { format, formatDistanceToNowStrict } from "date-fns";
import { ArrowDown, ArrowUp, BadgeCheck } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Sparkline } from "@/components/app/Sparkline";
import { cn } from "@/lib/utils";
import type { UserDto } from "./usersApi";

export const lastSeen = (u: UserDto) => u.lastActivityAt ?? u.lastLoginAt;

const relative = (iso: string | null) => {
  if (!iso) return "never";
  const d = new Date(iso);
  const secs = (Date.now() - d.getTime()) / 1000;
  if (secs < 60) return "less than a minute ago";
  return formatDistanceToNowStrict(d, { addSuffix: true });
};

function SortableHeader({
  label,
  column,
}: {
  label: string;
  column: { getIsSorted: () => false | "asc" | "desc"; toggleSorting: (desc?: boolean) => void };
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

export const columns: ColumnDef<UserDto>[] = [
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate")}
        onCheckedChange={(v) => table.toggleAllPageRowsSelected(!!v)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox checked={row.getIsSelected()} onCheckedChange={(v) => row.toggleSelected(!!v)} aria-label="Select row" />
    ),
    enableSorting: false,
    enableGlobalFilter: false,
    size: 40,
    meta: { align: "center" },
  },
  {
    accessorKey: "name",
    header: ({ column }) => <SortableHeader label="Name" column={column} />,
    cell: ({ row }) => {
      const u = row.original;
      const blocked = u.status === "Blocked";
      const subtitle = [u.title, u.company].filter(Boolean).join(", ") || "N/A";
      return (
        <div className="leading-tight">
          <div className={cn("flex items-center gap-1 font-medium", blocked && "line-through")}>
            <span>{u.name}</span>
            {u.emailVerified && (
              <span title="Verified user" aria-label="Verified user">
                <BadgeCheck className="size-4 text-blue-600" aria-hidden="true" />
              </span>
            )}
          </div>
          <div className="text-xs text-muted-foreground">{subtitle}</div>
        </div>
      );
    },
    meta: { align: "left" },
  },
  {
    accessorKey: "email",
    header: ({ column }) => <SortableHeader label="Email" column={column} />,
    cell: ({ row }) => row.original.email,
    meta: { align: "left" },
  },
  {
    accessorKey: "status",
    header: ({ column }) => <SortableHeader label="Status" column={column} />,
    cell: ({ row }) => row.original.status,
    enableGlobalFilter: false,
    meta: { align: "left" },
  },
  {
    id: "lastSeen",
    accessorFn: (r) => {
      const v = lastSeen(r);
      return v ? new Date(v) : undefined;
    },
    sortingFn: "datetime",
    sortUndefined: "last",
    enableGlobalFilter: false,
    header: ({ column }) => <SortableHeader label="Last seen" column={column} />,
    cell: ({ row }) => {
      const u = row.original;
      const iso = lastSeen(u);
      return (
        <div className="leading-tight">
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="cursor-default">{relative(iso)}</span>
            </TooltipTrigger>
            {iso && <TooltipContent>{format(new Date(iso), "MMMM d, yyyy HH:mm:ss")}</TooltipContent>}
          </Tooltip>
          <Sparkline data={u.activity} className="mt-1" muted={u.status === "Blocked"} />
        </div>
      );
    },
    meta: { align: "left" },
  },
];

declare module "@tanstack/react-table" {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData, TValue> {
    align?: "left" | "right" | "center";
  }
}
