import { get, post } from "@/lib/api";

export type UserStatus = "Unverified" | "Active" | "Blocked";

export type UserDto = {
  id: string;
  name: string;
  email: string;
  status: UserStatus;
  createdAt: string;
  lastLoginAt: string | null;
  lastActivityAt: string | null;
};

export type BulkResult = { affected: number; selfAffected: boolean };

export const usersKey = ["users"] as const;

export const getUsers = () => get<UserDto[]>("/users");
export const blockUsers = (ids: string[]) => post<BulkResult>("/users/block", { ids });
export const unblockUsers = (ids: string[]) => post<BulkResult>("/users/unblock", { ids });
export const deleteUsers = (ids: string[]) => post<BulkResult>("/users/delete", { ids });
export const deleteUnverified = () => post<BulkResult>("/users/delete-unverified");
