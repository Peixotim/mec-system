import { ChevronDown, Plus, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

export function Disclosure({ title, icon: Icon = Plus, children }: { title: string; icon?: LucideIcon; children: ReactNode }) {
  return (
    <details className="disclosure group rounded-xl bg-surface shadow-card">
      <summary className="press flex min-h-16 list-none items-center gap-3 rounded-xl px-5 font-bold [&::-webkit-details-marker]:hidden">
        <span className="grid size-9 place-items-center rounded-full bg-soft text-onsoft">
          <Icon size={18} strokeWidth={2.5} aria-hidden />
        </span>
        <span className="flex-1">{title}</span>
        <ChevronDown size={18} aria-hidden className="text-muted transition-transform duration-300 group-open:rotate-180" />
      </summary>
      <div className="border-t border-line p-5">{children}</div>
    </details>
  )
}
