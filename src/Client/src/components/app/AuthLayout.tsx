import type { ReactNode } from "react";
import { Logo } from "./Logo";

export function AuthLayout({
  eyebrow,
  title,
  children,
  aside,
  footerLeft,
  footerRight,
}: {
  eyebrow: string;
  title: string;
  children: ReactNode;
  aside?: ReactNode;
  footerLeft?: ReactNode;
  footerRight?: ReactNode;
}) {
  return (
    <div className="min-h-svh bg-muted/30">
      <div className="flex min-h-svh w-full">
        <main className={`flex w-full flex-col items-center px-4 py-8 sm:px-8 sm:py-12 lg:justify-center ${aside ? "lg:w-[55%] lg:border-r lg:border-border/70" : "lg:w-full"}`}>
          <div className="w-full max-w-md">
          <Logo className="text-xl" />
            <div className="mt-12">
              <p className="text-sm text-muted-foreground">{eyebrow}</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight">{title}</h1>
            </div>
            <div className="mt-8">{children}</div>
            <div className="flex items-center justify-between pt-8 text-xs text-muted-foreground">
              <span>{footerLeft}</span>
              <span>{footerRight}</span>
            </div>
          </div>
        </main>
        {aside && <aside className="hidden w-[45%] lg:flex">{aside}</aside>}
      </div>
    </div>
  );
}
