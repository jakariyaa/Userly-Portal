import { useState } from "react";
import { Lock, LockOpen, Trash2, UserX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button.variants";
import { Input } from "@/components/ui/input";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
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
import { cn } from "@/lib/utils";

type Props = {
  selectedIds: string[];
  unverifiedCount: number;
  pending: boolean;
  filter: string;
  onFilterChange: (value: string) => void;
  onBlock: (ids: string[]) => void;
  onUnblock: (ids: string[]) => void;
  onDelete: (ids: string[]) => void;
  onDeleteUnverified: () => void;
};

type Dialog = null | { kind: "delete"; count: number } | { kind: "deleteUnverified"; count: number };

const plural = (n: number) => (n === 1 ? "user" : "users");
const primaryOutline = "border-primary/60 text-primary hover:bg-primary/10 hover:text-primary";
const dangerOutline = "border-destructive/50 text-destructive hover:bg-destructive/10 hover:text-destructive";

function IconAction({ label, className, ...props }: React.ComponentProps<typeof Button> & { label: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="inline-flex">
          <Button variant="outline" size="icon" aria-label={label} className={className} {...props} />
        </span>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

export function UsersToolbar({
  selectedIds,
  unverifiedCount,
  pending,
  filter,
  onFilterChange,
  onBlock,
  onUnblock,
  onDelete,
  onDeleteUnverified,
}: Props) {
  const [dialog, setDialog] = useState<Dialog>(null);
  const none = selectedIds.length === 0;

  return (
    <>
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <Button variant="outline" className={primaryOutline} disabled={none || pending} onClick={() => onBlock(selectedIds)}>
          <Lock />
          Block
        </Button>
        <IconAction label="Unblock selected" className={primaryOutline} disabled={none || pending} onClick={() => onUnblock(selectedIds)}>
          <LockOpen />
        </IconAction>
        <IconAction
          label="Delete selected"
          className={dangerOutline}
          disabled={none || pending}
          onClick={() => setDialog({ kind: "delete", count: selectedIds.length })}
        >
          <Trash2 />
        </IconAction>
        <IconAction
          label="Delete all unverified users"
          className={dangerOutline}
          disabled={pending}
          onClick={() => setDialog({ kind: "deleteUnverified", count: unverifiedCount })}
        >
          <UserX />
        </IconAction>

        <span className={cn("text-sm text-muted-foreground ml-1", none && "invisible")} aria-live="polite">
          {selectedIds.length} selected
        </span>

        <Input
          value={filter}
          onChange={(e) => onFilterChange(e.target.value)}
          placeholder="Filter"
          aria-label="Filter users"
          className="ml-auto w-full sm:w-48"
        />
      </div>

      <AlertDialog open={dialog !== null} onOpenChange={(open) => !open && setDialog(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {dialog?.kind === "deleteUnverified" ? "Delete all unverified users?" : "Delete selected users?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              This permanently deletes {dialog?.count ?? 0} {plural(dialog?.count ?? 0)}. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className={buttonVariants({ variant: "destructive" })}
              onClick={() => {
                if (dialog?.kind === "delete") onDelete(selectedIds);
                else if (dialog?.kind === "deleteUnverified") onDeleteUnverified();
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
