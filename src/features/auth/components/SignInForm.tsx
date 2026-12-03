'use client'

import { AlertCircle } from 'lucide-react'
import { startTransition, useActionState, type ReactNode } from 'react'
import { initialActionState, type ActionState } from '@/shared/lib/actionState'
import { buttonClasses } from '@/shared/ui/buttonClasses'

type SignInFormProps = {
  action: (state: ActionState, form: FormData) => Promise<ActionState>
  submitLabel: string
  pendingLabel: string
  footnote: string
  children: ReactNode
}

export function SignInForm({ action, submitLabel, pendingLabel, footnote, children }: SignInFormProps) {
  const [state, dispatch, pending] = useActionState(action, initialActionState)

  return (
    <form
      onSubmit={(event) => {
        // A plain action prop would clear what was typed even when the sign in is refused.
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        startTransition(() => dispatch(data))
      }}
      className="flex flex-1 animate-rise flex-col gap-3"
    >
      {children}
      {state.error && (
        <p role="alert" className="flex animate-shake items-center gap-2 rounded-md bg-soft px-4 py-3 text-sm font-medium text-onsoft">
          <AlertCircle size={18} aria-hidden className="shrink-0" />
          {state.error}
        </p>
      )}
      <div className="mt-auto grid gap-3 pt-6 lg:mt-3 lg:pt-0">
        <button type="submit" disabled={pending} className={`${buttonClasses('primary', 'lg')} h-15 rounded-[20px] text-lg`}>
          {pending && <span aria-hidden className="size-5 animate-spin rounded-full border-[2.5px] border-onaction/35 border-t-onaction" />}
          {pending ? pendingLabel : submitLabel}
        </button>
        <p className="text-center text-sm text-muted">{footnote}</p>
      </div>
    </form>
  )
}
