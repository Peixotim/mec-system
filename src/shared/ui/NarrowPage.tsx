import Link from 'next/link'
import type { ReactNode } from 'react'
import { shopName } from '@/shared/config'
import { ThemeToggle } from '@/shared/theme/ThemeToggle'

export function NarrowPage({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 pb-[max(2rem,env(safe-area-inset-bottom))]">
      <header className="flex items-center justify-between py-3">
        <Link href="/" className="flex min-h-11 items-center font-display text-lg font-bold tracking-tight">
          {shopName}
        </Link>
        <ThemeToggle />
      </header>
      <main className="grid content-start gap-6 pt-6">
        <div className="grid gap-1">
          <h1 className="font-display text-3xl font-bold tracking-tight">{title}</h1>
          {description && <p className="text-muted">{description}</p>}
        </div>
        {children}
      </main>
    </div>
  )
}
