import Link from 'next/link'

type SegmentedLinksProps = { label: string; options: { href: string; label: string; active: boolean }[] }

export function SegmentedLinks({ label, options }: SegmentedLinksProps) {
  return (
    <nav aria-label={label} className="flex gap-1 overflow-x-auto rounded-md bg-subtle p-1">
      {options.map((option) => (
        <Link
          key={option.href}
          href={option.href}
          replace
          scroll={false}
          aria-current={option.active ? 'page' : undefined}
          className="flex min-h-11 flex-1 items-center justify-center rounded-sm px-3 text-sm font-medium whitespace-nowrap text-muted aria-[current=page]:bg-surface aria-[current=page]:font-semibold aria-[current=page]:text-fg"
        >
          {option.label}
        </Link>
      ))}
    </nav>
  )
}
