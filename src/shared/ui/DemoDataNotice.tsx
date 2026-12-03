'use client'

import { HardDrive, RotateCcw } from 'lucide-react'
import { resetDatabase } from '@/shared/data/store'
import { initialActionState } from '@/shared/lib/actionState'
import { buttonClasses } from './buttonClasses'
import { ConfirmDialog } from './ConfirmDialog'

export function DemoDataNotice() {
  return (
    <aside className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-line p-4">
      <p className="flex items-center gap-3 text-sm text-muted">
        <HardDrive size={18} aria-hidden className="shrink-0" />
        Demonstração: tudo fica salvo só neste navegador.
      </p>
      <ConfirmDialog
        trigger={
          <>
            <RotateCcw size={16} aria-hidden />
            Restaurar exemplo
          </>
        }
        triggerClassName={buttonClasses('ghost')}
        title="Restaurar dados de exemplo?"
        message="Clientes, ordens e fotos cadastrados neste navegador serão apagados."
        confirmLabel="Restaurar"
        action={async () => {
          await resetDatabase()
          return initialActionState
        }}
      />
    </aside>
  )
}
