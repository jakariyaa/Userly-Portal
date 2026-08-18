import { useState } from "react";
import { LockOpen, Trash2, UserX } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { buttonVariants } from "@/components/ui/button";

type Props = {
  selectedIds: string[];
  unverifiedCount: number;
  pending: boolean;
  onBlock: (ids: string[]) => void;
  onUnblock: (ids: string[]) => void;
  onDelete: (ids: string[]) => void;
  onDeleteUnverified: () => void;
};

type Dialog =
  | null
  | { kind: "delete"; count: number }
  | { kind: "deleteUnverified"; count: number };

const plural = (n: number) => (n === 1 ? "user" : "users");

export function UsersToolbar({
  selectedIds,
  unverifiedCount,
  pending,
  onBlock,
  onUnblock,
  onDelete,
  onDeleteUnverified,
}: Props) {
  const [dialog, setDialog] = useState<Dialog>(null);
  const none = selectedIds.length === 0;

  return (
    <>
      <div className="flex items-center gap-2 mb-3">
        <Button
          variant="outline"
          disabled={none || pending}
          onClick={() => onBlock(selectedIds)}
        >
          Block
        </Button>

        <Tooltip>
          <TooltipTrigger asChild>
            <span className="inline-flex">
              <Button
                variant="outline"
                size="icon"
                disabled={none || pending}
                onClick={() => onUnblock(selectedIds)}
                aria-label="Unblock selected"
              >
                <LockOpen />
              </Button>
            </span>
          </TooltipTrigger>
          <TooltipContent>Unblock selected</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <span className="inline-flex">
              <Button
                variant="outline"
                size="icon"
                disabled={none || pending}
                onClick={() =>
                  setDialog({ kind: "delete", count: selectedIds.length })
                }
                aria-label="Delete selected"
              >
                <Trash2 />
              </Button>
            </span>
          </TooltipTrigger>
          <TooltipContent>Delete selected</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <span className="inline-flex">
              <Button
                variant="outline"
                size="icon"
                disabled={pending}
                onClick={() =>
                  setDialog({
                    kind: "deleteUnverified",
                    count: unverifiedCount,
                  })
                }
                aria-label="Delete all unverified users"
              >
                <UserX />
              </Button>
            </span>
          </TooltipTrigger>
          <TooltipContent>Delete all unverified users</TooltipContent>
        </Tooltip>

        <span className="ml-auto text-sm text-muted-foreground">
          {selectedIds.length} selected
        </span>
      </div>

      <AlertDialog
        open={dialog !== null}
        onOpenChange={(open) => !open && setDialog(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {dialog?.kind === "deleteUnverified"
                ? "Delete all unverified users?"
                : "Delete selected users?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              This permanently deletes {dialog?.count ?? 0}{" "}
              {plural(dialog?.count ?? 0)}. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className={buttonVariants({ variant: "destructive" })}
              onClick={() => {
                if (dialog?.kind === "delete") onDelete(selectedIds);
                else if (dialog?.kind === "deleteUnverified")
                  onDeleteUnverified();
                setDialog(null);
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
