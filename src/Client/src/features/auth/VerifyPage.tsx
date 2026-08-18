import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { AuthLayout } from "@/components/app/AuthLayout";
import { ApiError } from "@/lib/api";
import { verify } from "./authApi";

export function VerifyPage({ token }: { token: string }) {
  const { data, error, isPending } = useQuery({
    queryKey: ["verify", token],
    queryFn: () => verify(token),
    enabled: token.length > 0,
    retry: false,
  });

  let title = "Verifying…";
  let body = "Please wait while we confirm your email address.";

  if (!token) {
    title = "Invalid link";
    body = "This verification link is invalid or has expired.";
  } else if (error) {
    title = "Verification failed";
    body = error instanceof ApiError ? error.detail : "Something went wrong. Please try again.";
  } else if (!isPending && data) {
    if (data.status === "Active") {
      title = "Email confirmed";
      body = "Your account is now active. You can continue to the app.";
    } else if (data.status === "Blocked") {
      title = "Account blocked";
      body = "Your email was confirmed, but this account is blocked.";
    } else {
      title = "Email confirmed";
      body = `Your account status is ${data.status}.`;
    }
  }

  return (
    <AuthLayout eyebrow="Email verification" title={title}>
      <p className="text-sm text-muted-foreground mb-6">{body}</p>
      <Button asChild className="w-full">
        <Link to="/login">Go to login</Link>
      </Button>
    </AuthLayout>
  );
}
