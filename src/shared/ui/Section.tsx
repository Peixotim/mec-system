import type { ReactNode } from 'react'

export function Section({ title, count, action, children }: { title: string; count?: number; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="grid gap-4">
      <div className="flex min-h-11 items-center justify-between gap-3">
        <h2 className="flex items-center gap-2.5 font-display text-xl font-extrabold tracking-[-0.03em]">
          {title}
          {count !== undefined && <span className="grid h-6 min-w-6 place-items-center rounded-full bg-fg px-2 font-label text-xs font-bold text-page tabular-nums">{count}</span>}
        </h2>
        {action}
      </div>
      {children}
    </section>
  )
}
