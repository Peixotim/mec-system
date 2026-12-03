import { ChevronLeft } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'

type PageHeaderProps = {
  title: ReactNode
  kicker?: ReactNode
  description?: ReactNode
  back?: { href: string; label: string }
  action?: ReactNode
}

export function PageHeader({ title, kicker, description, back, action }: PageHeaderProps) {
  return (
    <header className="grid gap-3">
      {back && (
        <Link href={back.href} className="press group -ml-1 inline-flex min-h-11 w-fit items-center gap-2 pr-2 text-sm font-semibold text-muted hover:text-fg">
          <span className="grid size-8 place-items-center rounded-full bg-surface shadow-card transition-transform group-hover:-translate-x-0.5">
            <ChevronLeft size={16} strokeWidth={2.5} aria-hidden />
          </span>
          {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="grid min-w-0 gap-2">
          {kicker && <p className="kicker">{kicker}</p>}
          <h1 className="font-display text-[clamp(2rem,6vw,2.75rem)] leading-[1.05] font-extrabold tracking-[-0.04em]">
            {title}
            <span aria-hidden className="text-action">
              .
            </span>
          </h1>
          {description && <div className="text-muted">{description}</div>}
        </div>
        {action}
      </div>
    </header>
  )
}
