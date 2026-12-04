'use client'

import { RotateCcw } from 'lucide-react'
import { buttonClasses } from './buttonClasses'

export function LoadError({ message, retry }: { message: string; retry: () => void }) {
  return (
    <div role="alert" className="mx-auto grid w-full max-w-md justify-items-center gap-4 rounded-xl bg-surface p-6 text-center shadow-card">
      <p className="font-bold">{message}</p>
      <button type="button" onClick={retry} className={buttonClasses('primary')}>
        <RotateCcw size={18} aria-hidden />
        Tentar de novo
      </button>
    </div>
  )
}
