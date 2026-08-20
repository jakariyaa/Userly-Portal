import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { VerifyPage } from "@/features/auth/VerifyPage";

// Public; does not redirect when a token exists (§6.1).
export const Route = createFileRoute("/verify")({
  validateSearch: z.object({ token: z.string().optional() }),
  component: function VerifyRouteComponent() {
    const { token } = Route.useSearch();
    return <VerifyPage token={token ?? ""} />;
  },
});
