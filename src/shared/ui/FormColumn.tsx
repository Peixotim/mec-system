import type { ReactNode } from 'react'

export function FormColumn({ children }: { children: ReactNode }) {
  return <div className="mx-auto grid w-full max-w-xl animate-rise content-center gap-6 lg:min-h-[calc(100dvh-4rem)]">{children}</div>
}
