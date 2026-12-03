import { ChevronLeft } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'

type PageHeaderProps = {
  title: string
  description?: ReactNode
  back?: { href: string; label: string }
  action?: ReactNode
}

export function PageHeader({ title, description, back, action }: PageHeaderProps) {
  return (
    <header className="grid gap-2">
      {back && (
        <Link href={back.href} className="-ml-1 inline-flex min-h-11 w-fit items-center gap-1 text-sm font-medium text-link">
          <ChevronLeft size={18} aria-hidden />
          {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="grid gap-1">
          <h1 className="font-display text-3xl font-bold tracking-tight">{title}</h1>
          {description && <div className="text-muted">{description}</div>}
        </div>
        {action}
      </div>
    </header>
  )
}
