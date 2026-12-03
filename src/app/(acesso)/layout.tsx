import type { ReactNode } from "react";
import { AuthIntro, AuthPanel } from "@/features/auth";
import { ThemeToggle } from "@/shared/theme/ThemeToggle";

export default function AccessLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <AuthPanel />
      <div className="flex flex-col px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-8">
        <header className="flex h-14 items-center justify-end">
          <ThemeToggle />
        </header>
        <main className="mx-auto flex w-full max-w-[400px] flex-1 flex-col pt-6 lg:justify-center lg:pt-0 lg:pb-14">
          <AuthIntro />
          {children}
        </main>
      </div>
    </div>
  );
}
