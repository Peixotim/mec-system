'use client'

import { usePathname } from 'next/navigation'
import { useGreeting } from '@/shared/lib/greeting'
import { AccessTabs } from '@/shared/ui/AccessTabs'
import { accessRole } from './accessRole'

export function AuthIntro() {
  const role = accessRole(usePathname())
  const hello = useGreeting()
  const copy =
    role === 'customer'
      ? { title: 'Cadê o meu carro', mark: '?', lead: 'Entre com seu celular e o código que a oficina passou.' }
      : { title: `${hello}, oficina`, mark: '.', lead: 'Entre para ver o pátio de hoje.' }

  return (
    <div className="grid gap-8 pb-6">
      <AccessTabs active={role} />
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
