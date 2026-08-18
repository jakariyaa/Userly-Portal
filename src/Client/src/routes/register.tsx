import { createFileRoute, redirect } from "@tanstack/react-router";
import { getToken } from "@/lib/auth";
import { RegisterPage } from "@/features/auth/RegisterPage";

export const Route = createFileRoute("/register")({
  beforeLoad: () => {
    if (getToken()) throw redirect({ to: "/" });
  },
  component: RegisterPage,
});
