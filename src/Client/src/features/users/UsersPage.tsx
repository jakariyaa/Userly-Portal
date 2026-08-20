import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
  type RowSelectionState,
  type SortingState,
} from "@tanstack/react-table";
import { AppShell } from "@/components/app/AppShell";
import { columns } from "./columns";
import { getUsers, usersKey } from "./usersApi";
import { UsersTable } from "./UsersTable";
import { UsersToolbar } from "./UsersToolbar";
import { useUserMutations } from "./useUserMutations";

export function UsersPage() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: usersKey,
    queryFn: getUsers,
    refetchOnWindowFocus: true,
    refetchInterval: 30_000, // keep "last seen" and sparklines fresh
  });

  const [sorting, setSorting] = useState<SortingState>([{ id: "lastSeen", desc: true }]);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [globalFilter, setGlobalFilter] = useState("");
  const users = useMemo(() => data ?? [], [data]);

  const table = useReactTable({
    data: users,
    columns,
    state: { sorting, rowSelection, globalFilter },
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: "includesString",
    enableRowSelection: true,
    getRowId: (r) => r.id,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  const selectedIds = useMemo(() => Object.keys(rowSelection).filter((id) => rowSelection[id]), [rowSelection]);
  const unverifiedCount = useMemo(() => users.filter((u) => u.status === "Unverified").length, [users]);

  const { block, unblock, remove, removeUnverified, pending } = useUserMutations({
    onSettledSelection: () => table.resetRowSelection(),
  });

  return (
    <AppShell>
      <div className="mb-6 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Users</h1>
          <p className="text-sm text-muted-foreground">Manage access and monitor account activity.</p>
        </div>
        <span className="text-sm text-muted-foreground">{users.length} total</span>
      </div>

      <div className="rounded-lg border bg-card p-3 shadow-sm md:p-4">
        <UsersToolbar
          selectedIds={selectedIds}
          unverifiedCount={unverifiedCount}
          pending={pending}
          filter={globalFilter}
          onFilterChange={setGlobalFilter}
          onBlock={(ids) => block.mutate(ids)}
          onUnblock={(ids) => unblock.mutate(ids)}
          onDelete={(ids) => remove.mutate(ids)}
          onDeleteUnverified={() => removeUnverified.mutate()}
        />

        {isError ? (
          <p className="text-destructive text-sm" role="alert">
            {error instanceof Error ? error.message : "Failed to load users."}
          </p>
        ) : (
          <UsersTable table={table} isLoading={isLoading} />
        )}
      </div>
    </AppShell>
  );
}
