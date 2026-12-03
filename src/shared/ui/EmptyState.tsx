import { Inbox, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

type EmptyStateProps = { title: string; description: string; action?: ReactNode; icon?: LucideIcon }

export function EmptyState({ title, description, action, icon: Icon = Inbox }: EmptyStateProps) {
  return (
    <div className="grid justify-items-center gap-3 rounded-xl border-2 border-dashed border-line px-6 py-10 text-center">
      <span className="grid size-14 place-items-center rounded-lg bg-subtle text-muted">
        <Icon size={24} aria-hidden />
      </span>
      <p className="font-display text-xl font-extrabold tracking-[-0.03em]">{title}</p>
      <p className="max-w-xs text-muted">{description}</p>
      {action}
    </div>
  )
}
