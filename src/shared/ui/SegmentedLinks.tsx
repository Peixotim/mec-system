import type { LucideIcon } from 'lucide-react'
import Link from 'next/link'
import type { CSSProperties } from 'react'

type SegmentedLinksProps = { label: string; options: { href: string; label: string; icon?: LucideIcon; active: boolean }[] }

export function SegmentedLinks({ label, options }: SegmentedLinksProps) {
  const active = options.findIndex((option) => option.active)
  return (
    <nav
      aria-label={label}
      style={{ '--active': active, '--count': options.length } as CSSProperties}
      className="relative grid auto-cols-fr grid-flow-col rounded-lg bg-subtle p-1 before:absolute before:inset-y-1 before:left-1 before:w-[calc((100%-8px)/var(--count))] before:translate-x-[calc(var(--active)*100%)] before:rounded-md before:bg-surface before:shadow-card before:transition-transform before:duration-[460ms] before:ease-(--spring-soft)"
    >
      {options.map(({ href, label: text, icon: Icon, active: current }) => (
        <Link
          key={href}
          href={href}
          replace
          scroll={false}
          aria-current={current ? 'page' : undefined}
          className="relative flex min-h-12 items-center justify-center gap-2 rounded-md px-2 text-sm font-semibold whitespace-nowrap text-muted transition-colors hover:text-fg aria-[current=page]:font-bold aria-[current=page]:text-fg"
        >
          {Icon && <Icon size={17} aria-hidden className="shrink-0 max-[22rem]:hidden" />}
          {text}
        </Link>
      ))}
    </nav>
  )
}
