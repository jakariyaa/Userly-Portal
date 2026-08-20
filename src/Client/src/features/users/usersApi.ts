import { get, post } from "@/lib/api";

export type UserStatus = "Unverified" | "Active" | "Blocked";

export type UserDto = {
  id: string;
  name: string;
  title: string | null;
  company: string | null;
  email: string;
  status: UserStatus;
  emailVerified: boolean;
  createdAt: string;
  lastLoginAt: string | null;
  lastActivityAt: string | null;
  /** Hits per day for the last 8 days, oldest first. */
  activity: number[];
};

export type BulkResult = { affected: number; selfAffected: boolean };

export const usersKey = ["users"] as const;

export const getUsers = () => get<UserDto[]>("/users");
export const getMe = () => get<UserDto>("/users/me");
export const blockUsers = (ids: string[]) => post<BulkResult>("/users/block", { ids });
export const unblockUsers = (ids: string[]) => post<BulkResult>("/users/unblock", { ids });
export const deleteUsers = (ids: string[]) => post<BulkResult>("/users/delete", { ids });
export const deleteUnverified = () => post<BulkResult>("/users/delete-unverified");
