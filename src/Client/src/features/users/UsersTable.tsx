import { flexRender, type ReactTable as TableInstance } from "@tanstack/react-table";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import type { UserDto } from "./usersApi";
import { usersTableFeatures } from "./tableConfig";

const alignClass = { left: "text-left", right: "text-right tabular-nums", center: "text-center" } as const;

export function UsersTable({ table, isLoading }: { table: TableInstance<typeof usersTableFeatures, UserDto>; isLoading: boolean }) {
  const columnCount = table.getAllColumns().length;
  const rows = table.getRowModel().rows;
  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((hg) => (
            <TableRow key={hg.id} className="hover:bg-transparent">
              {hg.headers.map((header) => (
                <TableHead
                  key={header.id}
                  style={header.column.id === "select" ? { width: 40 } : undefined}
                  className={cn("h-11", alignClass[header.column.columnDef.meta?.align ?? "left"])}
                >
                  {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {isLoading ? (
            <TableRow>
              <TableCell colSpan={columnCount} className="h-24 text-center text-muted-foreground">
                Loading…
              </TableCell>
            </TableRow>
          ) : rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columnCount} className="h-24 text-center text-muted-foreground">
                No users match.
              </TableCell>
            </TableRow>
          ) : (
            rows.map((row) => {
              const blocked = row.original.status === "Blocked";
              return (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() ? "selected" : undefined}
                  className={cn(blocked && "text-muted-foreground")}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className={cn("py-3", alignClass[cell.column.columnDef.meta?.align ?? "left"])}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
}
