'use client'

import { ChevronRight, Plus, X, type LucideIcon } from 'lucide-react'
import { createContext, useEffect, useId, useRef, useState, type ReactNode } from 'react'

export const ModalClose = createContext<(() => void) | null>(null)

type ModalProps = {
  title: string
  description?: string
  icon?: LucideIcon
  // Without a custom trigger the modal opens from a full width row.
  trigger?: ReactNode
  triggerClassName?: string
  children: ReactNode
}

const rowClasses = 'press lift group flex min-h-16 w-full items-center gap-3 rounded-xl bg-surface px-5 text-left font-bold shadow-card'

export function Modal({ title, description, icon: Icon = Plus, trigger, triggerClassName = rowClasses, children }: ModalProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const [opening, setOpening] = useState(0)
  const close = () => dialog.current?.close()

  // Opening after the render lets the browser focus the first field.
  useEffect(() => {
    if (opening) dialog.current?.showModal()
  }, [opening])

  return (
    <>
      <button type="button" aria-haspopup="dialog" className={triggerClassName} onClick={() => setOpening(opening + 1)}>
        {trigger ?? (
          <>
            <span className="grid size-9 place-items-center rounded-full bg-soft text-onsoft">
              <Icon size={18} strokeWidth={2.5} aria-hidden />
            </span>
            <span className="flex-1">{title}</span>
            <ChevronRight size={18} aria-hidden className="text-muted transition-transform group-hover:translate-x-0.5" />
          </>
        )}
      </button>
      <dialog ref={dialog} aria-labelledby={titleId} {...{ closedby: 'any' }} className="sheet border border-line bg-surface p-0 text-left text-fg shadow-lift print:hidden">
        <div className="relative min-h-0 overflow-y-auto overscroll-contain px-5 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-8">
          <div className="mb-6 flex items-center gap-4 pr-12">
            <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-lg bg-soft text-onsoft">
              <Icon size={22} />
            </span>
            <div className="grid min-w-0 gap-1">
              <h2 id={titleId} className="font-display text-2xl leading-tight font-extrabold tracking-[-0.03em]">
                {title}
                <span aria-hidden className="text-action">
                  .
                </span>
              </h2>
              {description && <p className="text-sm text-muted">{description}</p>}
            </div>
          </div>
          <ModalClose value={close}>{opening > 0 && <div key={opening}>{children}</div>}</ModalClose>
          <button type="button" aria-label="Fechar" onClick={close} className="press absolute top-4 right-3 grid size-11 place-items-center rounded-full bg-subtle text-muted hover:text-fg sm:top-6 sm:right-6">
            <X size={20} aria-hidden />
          </button>
        </div>
      </dialog>
    </>
  )
}
