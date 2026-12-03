import type { ReactNode } from 'react'

export function EmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return (
    <div className="grid justify-items-start gap-2 rounded-md border border-dashed border-control p-5">
      <p className="font-semibold">{title}</p>
      <p className="text-muted">{description}</p>
      {action}
    </div>
  )
}
