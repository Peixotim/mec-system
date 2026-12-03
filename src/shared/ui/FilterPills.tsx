import Link from 'next/link'

type FilterPillsProps = { label: string; options: { href: string; label: string; count?: number; active: boolean }[] }

export function FilterPills({ label, options }: FilterPillsProps) {
  return (
    <nav aria-label={label} className="-mx-4 flex gap-1.5 overflow-x-auto px-4 [scrollbar-width:none] lg:mx-0 lg:px-0">
      {options.map((option) => (
        <Link
          key={option.href}
          href={option.href}
          replace
          scroll={false}
          aria-current={option.active ? 'page' : undefined}
          className="press inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-semibold text-muted hover:bg-subtle hover:text-fg aria-[current=page]:bg-fg aria-[current=page]:text-page"
        >
          {option.label}
          {option.count !== undefined && option.count > 0 && (
            <span className="grid h-5 min-w-5 place-items-center rounded-full bg-subtle px-1.5 font-label text-[11px] font-bold text-fg">{option.count}</span>
          )}
        </Link>
      ))}
    </nav>
  )
}
