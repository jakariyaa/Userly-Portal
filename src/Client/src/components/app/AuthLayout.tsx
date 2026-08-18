import type { ReactNode } from "react";
import { Logo } from "./Logo";
import { PolyPanel } from "./PolyPanel";

export function AuthLayout({
  eyebrow,
  title,
  children,
  footerLeft,
  footerRight,
}: {
  eyebrow: string;
  title: string;
  children: ReactNode;
  footerLeft?: ReactNode;
  footerRight?: ReactNode;
}) {
  return (
    <div className="min-h-svh grid lg:grid-cols-2 bg-background">
      <div className="flex flex-col px-6 py-8 sm:px-12 lg:px-16">
        <Logo className="text-2xl" />
        <div className="flex-1 flex items-center">
          <div className="w-full max-w-sm mx-auto">
            <p className="text-xs text-muted-foreground">{eyebrow}</p>
            <h1 className="text-xl font-semibold mb-6">{title}</h1>
            {children}
          </div>
        </div>
        <div className="flex items-center justify-between text-xs text-muted-foreground pt-8">
          <span>{footerLeft}</span>
          <span>{footerRight}</span>
        </div>
      </div>
      <div className="hidden lg:block relative overflow-hidden">
        <PolyPanel className="absolute inset-0 h-full w-full" />
      </div>
    </div>
  );
}
