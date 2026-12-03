import type { LucideIcon } from 'lucide-react'

const tones = {
  neutral: 'bg-subtle text-fg',
  info: 'bg-infobg text-info',
  action: 'bg-soft text-onsoft',
  warn: 'bg-warnbg text-warn',
  ok: 'bg-okbg text-ok',
}

export type Tone = keyof typeof tones

export const toneFills: Record<Tone, string> = { neutral: 'bg-fg', info: 'bg-info', action: 'bg-action', warn: 'bg-warn', ok: 'bg-ok' }

export const toneStrokes: Record<Tone, string> = { neutral: 'stroke-fg', info: 'stroke-info', action: 'stroke-action', warn: 'stroke-warn', ok: 'stroke-ok' }

export function Badge({ tone, label, icon: Icon }: { tone: Tone; label: string; icon?: LucideIcon }) {
  return (
    <span className={`inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full px-2.5 font-label text-[11px] font-bold whitespace-nowrap ${tones[tone]}`}>
      {Icon && <Icon size={13} strokeWidth={2.75} aria-hidden />}
      {label}
    </span>
  )
}
