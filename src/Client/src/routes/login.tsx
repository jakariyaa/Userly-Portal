import { createFileRoute, redirect } from "@tanstack/react-router";
import { getToken } from "@/lib/auth";
import { LoginPage } from "@/features/auth/LoginPage";

export const Route = createFileRoute("/login")({
  beforeLoad: () => {
    if (getToken()) throw redirect({ to: "/" });
  },
  component: LoginPage,
});
