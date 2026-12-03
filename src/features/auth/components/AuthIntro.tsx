'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSyncExternalStore } from 'react'
import { greeting } from '@/shared/lib/greeting'

const customerPath = '/cliente/entrar'
const tabs = [
  { href: '/entrar', label: 'Oficina' },
  { href: customerPath, label: 'Sou cliente' },
]

const noUpdates = () => () => {}

// The hour only exists in the browser; the server sends a neutral greeting.
function useGreeting() {
  return useSyncExternalStore(noUpdates, () => greeting(new Date().getHours()), () => 'Olá')
}

export function AuthIntro() {
  const customer = usePathname() === customerPath
  const hello = useGreeting()
  const [first, second] = customer ? ['Cadê o', 'meu carro?'] : [`${hello},`, 'oficina.']

  return (
    <div className="grid gap-6 pb-6">
      <h1 key={String(customer)} className="animate-rise text-[42px] leading-[0.98] font-extrabold tracking-[-0.05em] lg:text-5xl">
        {first}
        <br />
        <span className="text-link">{second}</span>
      </h1>
      <nav aria-label="Tipo de acesso" data-active={customer ? 1 : 0} className="relative grid grid-cols-2 rounded-md bg-subtle p-1 before:absolute before:inset-y-1 before:left-1 before:w-[calc(50%-4px)] before:rounded-[11px] before:bg-surface before:shadow-card before:transition-transform before:duration-500 before:ease-spring data-[active=1]:before:translate-x-full">
        {tabs.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            replace
            scroll={false}
            aria-current={(tab.href === customerPath) === customer ? 'page' : undefined}
            className="relative grid h-11 place-items-center rounded-[11px] text-[15px] font-semibold text-muted transition-colors aria-[current=page]:text-fg"
          >
            {tab.label}
          </Link>
        ))}
      </nav>
    </div>
  )
}
