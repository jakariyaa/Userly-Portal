import type { ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { LogOut, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { clearToken } from "@/lib/auth";
import { queryClient } from "@/lib/queryClient";
import { getMe } from "@/features/users/usersApi";
import { Logo } from "./Logo";

export function AppShell({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const { data: me } = useQuery({ queryKey: ["me"], queryFn: getMe, staleTime: 60_000 });

  const signOut = () => {
    clearToken();
    queryClient.clear();
    void navigate({ to: "/login" });
  };

  const initials = me ? me.name.split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase() : "";

  return (
    <div className="min-h-svh bg-background">
      <header className="border-b bg-background">
        <div className="container mx-auto px-4 md:px-6 h-14 flex items-center gap-6">
          <Link to="/" className="shrink-0">
            <Logo className="text-lg" />
          </Link>
          <nav className="flex items-center gap-1 text-sm">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-md px-3 h-9 text-muted-foreground hover:bg-accent hover:text-accent-foreground [&.active]:bg-accent [&.active]:text-accent-foreground"
              activeOptions={{ exact: true }}
            >
              <Users className="size-4" />
              Users
            </Link>
          </nav>
          <div className="ml-auto flex items-center gap-3">
            {me && (
              <div className="hidden sm:flex items-center gap-2 text-sm">
                <span className="size-8 rounded-full bg-primary/10 text-primary grid place-content-center text-xs font-semibold">
                  {initials}
                </span>
                <span className="leading-tight">
                  <span className="block font-medium">{me.name}</span>
                  <span className="block text-xs text-muted-foreground">{me.email}</span>
                </span>
              </div>
            )}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="icon" onClick={signOut} aria-label="Log out">
                  <LogOut />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Log out</TooltipContent>
            </Tooltip>
          </div>
        </div>
      </header>
      <main className="container mx-auto p-4 md:p-6">{children}</main>
    </div>
  );
}
