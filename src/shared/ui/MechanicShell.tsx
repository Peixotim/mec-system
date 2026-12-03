'use client'

import { ClipboardList, LayoutDashboard, Plus, Users } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'
import { shopName } from '@/shared/config'
import { ThemeToggle } from '@/shared/theme/ThemeToggle'

const items = [
  { href: '/painel', label: 'Painel', icon: LayoutDashboard },
  { href: '/ordens', label: 'Ordens', icon: ClipboardList },
  { href: '/ordens/nova', label: 'Nova', icon: Plus },
  { href: '/clientes', label: 'Clientes', icon: Users },
]

function activeHref(pathname: string) {
  const path = pathname.startsWith('/veiculos') ? '/clientes' : pathname
  return items.filter((item) => path === item.href || path.startsWith(`${item.href}/`)).at(-1)?.href
}

export function MechanicShell({ signOut, children }: { signOut: ReactNode; children: ReactNode }) {
  const active = activeHref(usePathname())

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15rem_1fr]">
      <header className="flex items-center justify-between border-b border-line bg-surface px-4 py-2 lg:sticky lg:top-0 lg:h-dvh lg:flex-col lg:items-stretch lg:justify-start lg:gap-6 lg:border-r lg:border-b-0 lg:p-3 print:hidden">
        <Link href="/painel" className="flex min-h-11 items-center font-display text-lg font-bold tracking-tight lg:px-3">
          {shopName}
        </Link>
        <nav aria-label="Principal" className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-4 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:static lg:grid-cols-1 lg:gap-1 lg:border-0 lg:pb-0">
          {items.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              aria-current={active === href ? 'page' : undefined}
              className="flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs font-medium text-muted aria-[current=page]:font-semibold aria-[current=page]:text-link lg:min-h-11 lg:flex-row lg:justify-start lg:gap-3 lg:rounded-sm lg:px-3 lg:text-sm lg:aria-[current=page]:bg-soft lg:aria-[current=page]:text-onsoft"
            >
              <Icon size={22} aria-hidden />
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1 lg:mt-auto lg:justify-between">
          <ThemeToggle />
          {signOut}
        </div>
      </header>
      <main className="mx-auto grid w-full max-w-5xl content-start gap-6 px-4 pt-4 pb-28 lg:px-8 lg:py-8">{children}</main>
    </div>
  )
}
