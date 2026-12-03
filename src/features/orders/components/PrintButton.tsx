'use client'

import { Printer } from 'lucide-react'
import { buttonClasses } from '@/shared/ui/buttonClasses'

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className={buttonClasses('secondary')}>
      <Printer size={18} aria-hidden />
      Imprimir
    </button>
  )
}
