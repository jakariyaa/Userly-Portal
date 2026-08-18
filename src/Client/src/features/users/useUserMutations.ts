import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { ApiError } from "@/lib/api";
import { clearToken } from "@/lib/auth";
import { blockUsers, deleteUnverified, deleteUsers, unblockUsers, usersKey, type BulkResult } from "./usersApi";

type Options = {
  /** Called after any successful mutation, e.g. to reset row selection. */
  onSettledSelection: () => void;
};

const plural = (n: number) => (n === 1 ? "user" : "users");

export function useUserMutations({ onSettledSelection }: Options) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const finish = (data: BulkResult, message: string, selfMessage: string) => {
    toast.success(message);
    onSettledSelection();
    if (data.selfAffected) {
      // §1.3: the caller affected their own account → log out immediately (no refetch: the session is gone).
      clearToken();
      queryClient.clear();
      void navigate({ to: "/login" });
      toast.info(selfMessage);
      return;
    }
    void queryClient.invalidateQueries({ queryKey: usersKey });
  };

  const onError = (err: unknown) => {
    // 401 is already handled globally by the api wrapper (redirect + toast).
    if (err instanceof ApiError && err.status === 401) return;
    toast.error(err instanceof ApiError ? err.detail : "Something went wrong. Please try again.");
  };

  const block = useMutation({
    mutationFn: blockUsers,
    onSuccess: (d) => finish(d, `Blocked ${d.affected} ${plural(d.affected)}.`, "You have blocked your own account."),
    onError,
  });
  const unblock = useMutation({
    mutationFn: unblockUsers,
    onSuccess: (d) => finish(d, `Unblocked ${d.affected} ${plural(d.affected)}.`, "You have unblocked your own account."),
    onError,
  });
  const remove = useMutation({
    mutationFn: deleteUsers,
    onSuccess: (d) => finish(d, `Deleted ${d.affected} ${plural(d.affected)}.`, "You have deleted your own account."),
    onError,
  });
  const removeUnverified = useMutation({
    mutationFn: deleteUnverified,
    onSuccess: (d) => finish(d, `Deleted ${d.affected} unverified ${plural(d.affected)}.`, "You have deleted your own account."),
    onError,
  });

  const pending = block.isPending || unblock.isPending || remove.isPending || removeUnverified.isPending;

  return { block, unblock, remove, removeUnverified, pending };
}
