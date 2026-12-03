import type { ReactNode } from "react";
import { AuthIntro, AuthPanel } from "@/features/auth";
import { shopName } from "@/shared/config";
import { ThemeToggle } from "@/shared/theme/ThemeToggle";

export default function AccessLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <AuthPanel />
      <div className="flex min-h-dvh flex-col px-5 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-8">
        <header className="mx-auto flex h-16 w-full max-w-[440px] items-center justify-between">
          <span className="font-label text-[13px] font-bold tracking-[0.12em] uppercase">{shopName}</span>
          <ThemeToggle />
        </header>
        <main className="mx-auto flex w-full max-w-[440px] flex-1 flex-col justify-center py-8">
          <AuthIntro />
          {children}
        </main>
        <footer className="text-center text-xs text-muted">{shopName} · Oficina mecânica</footer>
      </div>
    </div>
  );
}
