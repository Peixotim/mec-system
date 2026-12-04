'use client'

import { ClipboardCheck, ClipboardList, LayoutDashboard, LogOut, Plus, ShieldCheck, Users } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { CSSProperties, ReactNode } from 'react'
import { can, roleInfo, type Role } from '@/shared/auth/permissions'
import { shopName } from '@/shared/config'
import { useHideOnScroll } from '@/shared/lib/useHideOnScroll'
import { ThemeToggle } from '@/shared/theme/ThemeToggle'
import { buttonClasses } from './buttonClasses'

const everyone = [
  { href: '/dashboard', label: 'Painel', icon: LayoutDashboard },
  { href: '/orders', label: 'Ordens', icon: ClipboardList },
  { href: '/inspections', label: 'Vistorias', icon: ClipboardCheck },
  { href: '/customers', label: 'Clientes', icon: Users },
]
const team = { href: '/team', label: 'Equipe', icon: ShieldCheck }

const newOrderHref = '/orders/new'

function activeIndex(items: typeof everyone, pathname: string) {
  const path = pathname.startsWith('/vehicles') ? '/customers' : pathname
  return items.findIndex((item) => path === item.href || path.startsWith(`${item.href}/`))
}

type MechanicShellProps = { staff: { name: string; role: Role }; signOut: () => void; children: ReactNode }

export function MechanicShell({ staff, signOut, children }: MechanicShellProps) {
  const items = can(staff.role, 'team.manage') ? [...everyone, team] : everyone
  const opensOrders = can(staff.role, 'order.open')
  const identity = `${staff.name} · ${roleInfo[staff.role].label}`
  const active = activeIndex(items, usePathname())
  const barHidden = useHideOnScroll()
  const indicator = { '--active': active, '--count': items.length } as CSSProperties
  const quietAction = 'press flex h-10 w-full items-center gap-3 rounded-md px-3 text-[13px] font-semibold text-muted hover:bg-subtle hover:text-fg'

  return (
    <div className="min-h-dvh">
      <aside className="fixed inset-y-4 left-4 z-30 hidden w-64 flex-col rounded-2xl border border-line bg-glass p-4 shadow-card backdrop-blur-xl lg:flex print:hidden">
        {opensOrders && (
          <Link href={newOrderHref} className={`${buttonClasses('primary', 'lg')} group`}>
            <Plus size={20} strokeWidth={2.5} aria-hidden className="transition-transform duration-500 ease-(--spring-soft) group-hover:rotate-90" />
            Nova ordem
          </Link>
        )}
        <nav aria-label="Principal" className="flex flex-1 flex-col justify-center">
          <div
            style={indicator}
            data-idle={active < 0}
            className="relative grid gap-1 before:absolute before:inset-x-0 before:top-0 before:h-12 before:translate-y-[calc(var(--active)*52px)] before:rounded-md before:bg-fg before:transition-[translate,opacity] before:duration-[460ms] before:ease-(--spring-soft) data-[idle=true]:before:opacity-0"
          >
            {items.map(({ href, label, icon: Icon }, index) => (
              <Link
                key={href}
                href={href}
                aria-current={index === active ? 'page' : undefined}
                className="relative flex h-12 items-center gap-3 rounded-md px-3 text-[15px] font-semibold text-fg/80 transition-colors duration-200 not-aria-[current=page]:hover:bg-subtle aria-[current=page]:text-page"
              >
                <Icon size={19} strokeWidth={2.25} aria-hidden />
                {label}
              </Link>
            ))}
          </div>
        </nav>
        <div className="grid gap-0.5">
          <ThemeToggle showLabel className="flex h-10 w-full items-center gap-3 px-3 text-[13px] font-semibold" />
          <form action={signOut}>
            <button type="submit" className={quietAction}>
              <LogOut size={16} aria-hidden />
              Sair
            </button>
          </form>
          <div className="px-3 pt-4">
            <p className="font-display text-base font-extrabold tracking-tight">{shopName}</p>
            <p className="kicker mt-0.5 truncate text-[10px]">{identity}</p>
          </div>
        </div>
      </aside>

      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-glass py-2 pr-2 pl-5 backdrop-blur-xl lg:hidden print:hidden">
        <span className="grid min-w-0">
          <span className="font-display text-lg leading-tight font-extrabold tracking-tight">{shopName}</span>
          <span className="kicker truncate text-[9px]">{identity}</span>
        </span>
        <div className="flex items-center">
          <ThemeToggle />
          <form action={signOut}>
            <button type="submit" aria-label="Sair" className="press grid size-11 place-items-center rounded-md text-muted hover:bg-subtle hover:text-fg">
              <LogOut size={20} aria-hidden />
            </button>
          </form>
        </div>
      </header>

      <div
        data-hidden={barHidden}
        className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-2.5 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-transform duration-500 ease-(--spring-soft) data-[hidden=true]:translate-y-[calc(100%+1rem)] lg:hidden print:hidden"
      >
        <nav
          aria-label="Principal"
          style={indicator}
          data-idle={active < 0}
          className="relative grid h-16 flex-1 auto-cols-fr grid-flow-col rounded-[26px] border border-line bg-glass p-1 shadow-card backdrop-blur-xl before:absolute before:inset-y-1 before:left-1 before:w-[calc((100%-0.5rem)/var(--count))] before:translate-x-[calc(var(--active)*100%)] before:rounded-[22px] before:bg-subtle before:transition-[translate,opacity] before:duration-[460ms] before:ease-(--spring-soft) data-[idle=true]:before:opacity-0"
        >
          {items.map(({ href, label, icon: Icon }, index) => (
            <Link
              key={href}
              href={href}
              aria-current={index === active ? 'page' : undefined}
              className="press relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold text-muted aria-[current=page]:text-fg"
            >
              <Icon size={22} strokeWidth={2.1} aria-hidden />
              {label}
            </Link>
          ))}
        </nav>
        {opensOrders && (
          <Link href={newOrderHref} aria-label="Nova ordem" className="press grid size-16 shrink-0 place-items-center rounded-[22px] bg-action text-onaction shadow-action">
            <Plus size={26} strokeWidth={2.5} aria-hidden />
          </Link>
        )}
      </div>

      <main className="mx-auto grid w-full max-w-5xl content-start gap-6 px-4 pt-4 pb-32 lg:max-w-none lg:py-8 lg:pr-8 lg:pl-[18.5rem]">
        <div className="mx-auto grid w-full max-w-5xl content-start gap-6">{children}</div>
      </main>
    </div>
  )
}
