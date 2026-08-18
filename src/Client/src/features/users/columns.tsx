import type { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import type { UserDto, UserStatus } from "./usersApi";

const formatDate = (iso: string | null) => (iso ? format(new Date(iso), "yyyy-MM-dd HH:mm") : "—");

const statusVariant: Record<UserStatus, "secondary" | "default" | "destructive"> = {
  Unverified: "secondary",
  Active: "default",
  Blocked: "destructive",
};

/** Clickable header for client-side sorting (§1.3). */
function SortableHeader({ label, column, align = "left" }: { label: string; column: { getIsSorted: () => false | "asc" | "desc"; toggleSorting: (desc?: boolean) => void }; align?: "left" | "right" | "center" }) {
  const sorted = column.getIsSorted();
  const Icon = sorted === "asc" ? ArrowUp : sorted === "desc" ? ArrowDown : ArrowUpDown;
  return (
    <button
      type="button"
      onClick={() => column.toggleSorting(sorted === "asc")}
      className={cn(
        "inline-flex h-8 items-center gap-1 rounded px-1 text-sm font-medium hover:bg-accent",
        align === "right" && "flex-row-reverse",
      )}
      aria-label={`Sort by ${label}`}
    >
      {label}
      <Icon className={cn("size-3.5", !sorted && "text-muted-foreground")} />
    </button>
  );
}

export const columns: ColumnDef<UserDto>[] = [
  {
    id: "select",
    header: ({ table }) => (
      <div className="flex justify-center">
        <Checkbox
          checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate")}
          onCheckedChange={(v) => table.toggleAllPageRowsSelected(!!v)}
          aria-label="Select all"
        />
      </div>
    ),
    cell: ({ row }) => (
      <div className="flex justify-center">
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(v) => row.toggleSelected(!!v)}
          aria-label="Select row"
        />
      </div>
    ),
    enableSorting: false,
    enableHiding: false,
    size: 40,
    meta: { align: "center" },
  },
  {
    accessorKey: "name",
    header: ({ column }) => <SortableHeader label="Name" column={column} />,
    cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
    meta: { align: "left" },
  },
  {
    accessorKey: "email",
    header: ({ column }) => <SortableHeader label="Email" column={column} />,
    cell: ({ row }) => <span className="text-muted-foreground">{row.original.email}</span>,
    meta: { align: "left" },
  },
  {
    id: "lastLoginAt",
    header: ({ column }) => <SortableHeader label="Last login" column={column} align="right" />,
    cell: ({ row }) => formatDate(row.original.lastLoginAt),
    sortingFn: "datetime",
    sortUndefined: "last",
    accessorFn: (r) => (r.lastLoginAt ? new Date(r.lastLoginAt) : undefined),
    meta: { align: "right" },
  },
  {
    id: "lastActivityAt",
    header: ({ column }) => <SortableHeader label="Last activity" column={column} align="right" />,
    cell: ({ row }) => formatDate(row.original.lastActivityAt),
    sortingFn: "datetime",
    sortUndefined: "last",
    accessorFn: (r) => (r.lastActivityAt ? new Date(r.lastActivityAt) : undefined),
    meta: { align: "right" },
  },
  {
    id: "createdAt",
    header: ({ column }) => <SortableHeader label="Registered" column={column} align="right" />,
    cell: ({ row }) => formatDate(row.original.createdAt),
    sortingFn: "datetime",
    accessorFn: (r) => new Date(r.createdAt),
    meta: { align: "right" },
  },
  {
    accessorKey: "status",
    header: ({ column }) => (
      <div className="flex justify-center">
        <SortableHeader label="Status" column={column} />
      </div>
    ),
    cell: ({ row }) => (
      <div className="flex justify-center">
        <Badge variant={statusVariant[row.original.status]}>{row.original.status}</Badge>
      </div>
    ),
    meta: { align: "center" },
  },
];

declare module "@tanstack/react-table" {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData, TValue> {
    align?: "left" | "right" | "center";
  }
}
