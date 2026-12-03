import type { ReactNode } from 'react'
import { panelClasses } from './panelClasses'

export function Disclosure({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className={panelClasses}>
      <summary className="flex min-h-13 items-center px-4 font-semibold text-link">{title}</summary>
      <div className="border-t border-line p-4">{children}</div>
    </details>
  )
}
