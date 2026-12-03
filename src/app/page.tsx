import type { Metadata } from "next";
import { ShopOverview, shopStructuredData } from "@/features/shop";
import { shopName } from "@/shared/config";
import { ThemeToggle } from "@/shared/theme/ThemeToggle";
import { AccessTabs } from "@/shared/ui/AccessTabs";

export const metadata: Metadata = { alternates: { canonical: "/" }, robots: { index: true, follow: true } };

export default function HomePage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 border-b border-line bg-glass backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between py-2 pr-2 pl-5 lg:py-3 lg:pl-4">
          <span className="font-label text-[13px] font-bold tracking-[0.12em] uppercase">{shopName}</span>
          <ThemeToggle />
        </div>
      </header>
      <main className="mx-auto grid w-full max-w-5xl content-start gap-8 px-4 pt-4 pb-10 lg:gap-12 lg:pt-8 lg:pb-16">
        <div className="w-full max-w-[440px] justify-self-center">
          <AccessTabs active="about" />
        </div>
        <ShopOverview />
      </main>
      <footer className="mt-auto pb-[max(1.5rem,env(safe-area-inset-bottom))] text-center text-xs text-muted">{shopName} · Oficina mecânica</footer>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(shopStructuredData).replace(/</g, "\\u003c") }} />
    </div>
  );
}
