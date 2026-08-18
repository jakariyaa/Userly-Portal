import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import {
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type RowSelectionState,
  type SortingState,
} from "@tanstack/react-table";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { clearToken } from "@/lib/auth";
import { queryClient } from "@/lib/queryClient";
import { columns } from "./columns";
import { getUsers, usersKey } from "./usersApi";
import { UsersTable } from "./UsersTable";
import { UsersToolbar } from "./UsersToolbar";
import { useUserMutations } from "./useUserMutations";

export function UsersPage() {
  const navigate = useNavigate();
  const { data, isLoading, isError, error } = useQuery({
    queryKey: usersKey,
    queryFn: getUsers,
    refetchOnWindowFocus: true,
  });

  const [sorting, setSorting] = useState<SortingState>([{ id: "lastLoginAt", desc: true }]);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const users = useMemo(() => data ?? [], [data]);

  const table = useReactTable({
    data: users,
    columns,
    state: { sorting, rowSelection },
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    enableRowSelection: true,
    getRowId: (r) => r.id,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  const selectedIds = useMemo(() => Object.keys(rowSelection).filter((id) => rowSelection[id]), [rowSelection]);
  const unverifiedCount = useMemo(() => users.filter((u) => u.status === "Unverified").length, [users]);

  const { block, unblock, remove, removeUnverified, pending } = useUserMutations({
    onSettledSelection: () => table.resetRowSelection(),
  });

  const signOut = () => {
    clearToken();
    queryClient.clear();
    void navigate({ to: "/login" });
  };

  return (
    <div className="container mx-auto p-4 md:p-6">
      <header className="flex items-center justify-between mb-4">
        <h1 className="text-lg font-semibold">Users</h1>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" onClick={signOut} aria-label="Sign out">
              <LogOut />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Sign out</TooltipContent>
        </Tooltip>
      </header>

      <UsersToolbar
        selectedIds={selectedIds}
        unverifiedCount={unverifiedCount}
        pending={pending}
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
  );
}
