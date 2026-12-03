'use client'

import { Check } from 'lucide-react'
import { usePathname } from 'next/navigation'
import { accessRole } from './accessRole'

const copy = {
  workshop: {
    title: 'Cada serviço, registrado.',
    perks: ['Ordens com fotos de antes e depois', 'Orçamento com custo e margem', 'QR code para o cliente acompanhar'],
  },
  customer: {
    title: 'Seu carro, à vista.',
    perks: ['Fotos de cada etapa do serviço', 'Orçamento item por item', 'Situação do carro a qualquer hora'],
  },
}

export function AuthPanel() {
  const role = accessRole(usePathname())
  const { title, perks } = copy[role]

  return (
    <aside data-role={role} className="authPanel relative hidden overflow-hidden lg:grid lg:place-items-center">
      <svg aria-hidden viewBox="0 0 1000 1200" preserveAspectRatio="xMidYMid slice" className="wave waveTop">
        <defs>
          <linearGradient id="waveTop" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--wave-light)" stopOpacity="0.85" />
            <stop offset="45%" stopColor="var(--wave-soft)" />
            <stop offset="100%" stopColor="var(--wave-deep)" />
          </linearGradient>
        </defs>
        <path d="M0,0 L700,0 C650,450 300,800 0,700 Z" fill="url(#waveTop)" />
      </svg>
      <svg aria-hidden viewBox="0 0 1000 1200" preserveAspectRatio="xMidYMid slice" className="wave waveValley">
        <defs>
          <linearGradient id="waveValley" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--wave-base)" />
            <stop offset="100%" stopColor="var(--wave-deep)" />
          </linearGradient>
        </defs>
        <path d="M0,1200 L0,600 C350,550 650,1050 1000,650 L1000,1200 Z" fill="url(#waveValley)" />
      </svg>
      <svg aria-hidden viewBox="0 0 1000 1200" preserveAspectRatio="xMidYMid slice" className="wave waveHill">
        <defs>
          <linearGradient id="waveHill" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--wave-light)" stopOpacity="0.6" />
            <stop offset="30%" stopColor="var(--wave-soft)" />
            <stop offset="100%" stopColor="var(--wave-deep)" />
          </linearGradient>
        </defs>
        <path d="M0,1200 L0,850 C250,600 500,800 850,1200 Z" fill="url(#waveHill)" />
      </svg>
      <div key={role} className="relative mx-12 grid max-w-md animate-blur-in gap-6 rounded-2xl border border-onaction/20 bg-(--wave-glass) p-10 text-onaction shadow-[0_8px_32px_rgb(40_0_4/0.36)] backdrop-blur-2xl">
        <p className="kicker text-onaction">Oficina mecânica</p>
        <p className="font-display text-5xl leading-[0.98] font-extrabold tracking-[-0.04em]">{title}</p>
        <ul className="grid gap-3 text-[15px] font-semibold">
          {perks.map((perk) => (
            <li key={perk} className="flex items-center gap-3">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-onaction/15">
                <Check size={14} strokeWidth={3} aria-hidden />
              </span>
              {perk}
            </li>
          ))}
        </ul>
      </div>
    </aside>
  )
}
