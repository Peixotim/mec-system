'use client'

import { useId, useRef, useState, useTransition, type ReactNode } from 'react'
import type { ActionState } from '@/shared/lib/actionState'
import { buttonClasses } from './buttonClasses'

type ConfirmDialogProps = {
  trigger: ReactNode
  triggerLabel?: string
  triggerClassName: string
  title: string
  message: string
  confirmLabel: string
  tone?: 'primary' | 'danger'
  action: () => Promise<ActionState>
}

export function ConfirmDialog({ trigger, triggerLabel, triggerClassName, title, message, confirmLabel, tone = 'danger', action }: ConfirmDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  function confirm() {
    startTransition(async () => {
      const result = await action()
      setError(result.error)
      if (!result.error) dialog.current?.close()
    })
  }

  return (
    <>
      <button type="button" aria-label={triggerLabel} className={triggerClassName} onClick={() => dialog.current?.showModal()}>
        {trigger}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        {...{ closedby: 'any' }}
        className="m-auto w-[min(26rem,calc(100%-2rem))] rounded-lg border border-line bg-surface p-5 text-left text-fg shadow-xl backdrop:bg-black/50"
      >
        <div className="grid gap-4">
          <h1 id={titleId} className="font-display text-2xl font-bold tracking-tight">
            {title}
          </h1>
          <p className="text-muted">{message}</p>
          <p role="alert" className="text-sm font-medium text-danger empty:hidden">
            {error}
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" autoFocus className={buttonClasses('secondary')} onClick={() => dialog.current?.close()}>
              Cancelar
            </button>
            <button type="button" disabled={pending} className={buttonClasses(tone === 'danger' ? 'danger' : 'primary')} onClick={confirm}>
              {pending ? 'Aguarde…' : confirmLabel}
            </button>
          </div>
        </div>
      </dialog>
    </>
  )
}
