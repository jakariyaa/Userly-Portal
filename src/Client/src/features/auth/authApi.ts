import { api, post } from "@/lib/api";
import type { UserDto } from "@/features/users/usersApi";
import type { LoginValues, RegisterValues } from "./schemas";

export type AuthResponse = { token: string; user: UserDto };

export const register = (values: RegisterValues) => post<AuthResponse>("/auth/register", values);
export const login = ({ email, password }: LoginValues) => post<AuthResponse>("/auth/login", { email, password });
export const verify = (token: string) =>
  api<{ status: UserDto["status"] }>(`/auth/verify?token=${encodeURIComponent(token)}`);
