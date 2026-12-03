import { LayoutGrid, List } from 'lucide-react'
import Link from 'next/link'

export type ViewMode = 'cards' | 'list'

export function viewMode(value: unknown): ViewMode {
  return value === 'lista' ? 'list' : 'cards'
}

export function ViewToggle({ mode, hrefFor }: { mode: ViewMode; hrefFor: (mode: ViewMode) => string }) {
  const options = [
    { mode: 'cards' as const, label: 'Ver em cartões', icon: LayoutGrid },
    { mode: 'list' as const, label: 'Ver em lista', icon: List },
  ]
  return (
    <nav aria-label="Modo de exibição" className="flex shrink-0 rounded-lg bg-subtle p-1 max-sm:hidden">
      {options.map(({ mode: option, label, icon: Icon }) => (
        <Link
          key={option}
          href={hrefFor(option)}
          replace
          scroll={false}
          aria-label={label}
          aria-current={option === mode ? 'page' : undefined}
          className="press grid size-12 place-items-center rounded-md text-muted hover:text-fg aria-[current=page]:bg-surface aria-[current=page]:text-fg aria-[current=page]:shadow-card"
        >
          <Icon size={18} aria-hidden />
        </Link>
      ))}
    </nav>
  )
}
