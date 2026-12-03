'use client'

import { CarFront, Wrench } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSyncExternalStore } from 'react'
import { greeting } from '@/shared/lib/greeting'
import { accessRole, customerSignInPath } from './accessRole'

const tabs = [
  { role: 'workshop', href: '/entrar', label: 'Oficina', icon: Wrench },
  { role: 'customer', href: customerSignInPath, label: 'Sou cliente', icon: CarFront },
] as const

const noUpdates = () => () => {}

// The hour only exists in the browser; the server sends a neutral greeting.
function useGreeting() {
  return useSyncExternalStore(noUpdates, () => greeting(new Date().getHours()), () => 'Olá')
}

export function AuthIntro() {
  const role = accessRole(usePathname())
  const hello = useGreeting()
  const copy =
    role === 'customer'
      ? { title: 'Cadê o meu carro', mark: '?', lead: 'Acompanhe o serviço com a placa e o celular cadastrados.' }
      : { title: `${hello}, oficina`, mark: '.', lead: 'Entre para ver o pátio de hoje.' }

  return (
    <div className="grid gap-8 pb-6">
      <nav
        aria-label="Tipo de acesso"
        data-active={role}
        className="relative grid grid-cols-2 rounded-lg bg-subtle p-1 before:absolute before:inset-y-1 before:left-1 before:w-[calc(50%-4px)] before:rounded-md before:bg-surface before:shadow-card before:transition-[translate] before:duration-[460ms] before:ease-(--spring-soft) data-[active=customer]:before:translate-x-full"
      >
        {tabs.map(({ role: tabRole, href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            replace
            scroll={false}
            aria-current={tabRole === role ? 'page' : undefined}
            className="relative flex h-11 items-center justify-center gap-2 text-sm font-semibold text-muted transition-colors duration-200 hover:text-fg aria-[current=page]:text-fg"
          >
            <Icon size={16} aria-hidden />
            {label}
          </Link>
        ))}
      </nav>
      <div key={role} className="grid animate-blur-in gap-2">
        <h1 className="font-display text-[clamp(2.25rem,4vw,3rem)] leading-[1.02] font-extrabold tracking-[-0.04em]">
          {copy.title}
          <span className="text-action">{copy.mark}</span>
        </h1>
        <p className="text-[15px] text-muted">{copy.lead}</p>
      </div>
    </div>
  )
}
