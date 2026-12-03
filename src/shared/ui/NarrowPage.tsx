import Link from 'next/link'
import type { ReactNode } from 'react'
import { shopName } from '@/shared/config'
import { ThemeToggle } from '@/shared/theme/ThemeToggle'
import { PageHeader } from './PageHeader'

type NarrowPageProps = {
  title: ReactNode
  kicker?: ReactNode
  description?: ReactNode
  back?: { href: string; label: string }
  children: ReactNode
}

export function NarrowPage({ children, ...header }: NarrowPageProps) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 border-b border-line bg-glass backdrop-blur-xl print:hidden">
        <div className="mx-auto flex w-full max-w-lg items-center justify-between py-2 pr-2 pl-5 lg:max-w-5xl lg:py-3 lg:pl-4">
          <Link href="/" className="press inline-flex min-h-11 items-center font-label text-[13px] font-bold tracking-[0.12em] uppercase">
            {shopName}
          </Link>
          <ThemeToggle />
        </div>
      </header>
      <main className="mx-auto grid w-full max-w-lg content-start gap-6 px-4 pt-6 pb-10 lg:max-w-5xl lg:gap-8 lg:pt-12 lg:pb-16">
        <PageHeader {...header} />
        {children}
      </main>
      <footer className="mt-auto pb-[max(1.5rem,env(safe-area-inset-bottom))] text-center text-xs text-muted">
        <Link href="/" className="press inline-flex min-h-11 items-center px-3 hover:text-fg">
          {shopName} · Endereço e horários
        </Link>
      </footer>
    </div>
  )
}
