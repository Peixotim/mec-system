'use client'

import { useRouter } from 'next/navigation'
import { startTransition, useActionState, useRef, type ReactNode } from 'react'
import { initialActionState, type ActionState } from '@/shared/lib/actionState'
import { SubmitButton } from './SubmitButton'

type ActionFormProps = {
  action: (state: ActionState, form: FormData) => Promise<ActionState>
  submitLabel: string
  pendingLabel?: string
  resetOnSuccess?: boolean
  children: ReactNode
}

export function ActionForm({ action, submitLabel, pendingLabel = 'Salvando…', resetOnSuccess, children }: ActionFormProps) {
  const formRef = useRef<HTMLFormElement>(null)
  const router = useRouter()
  const [state, dispatch, pending] = useActionState(async (previous: ActionState, form: FormData) => {
    const next = await action(previous, form)
    if (next.redirectTo) router.push(next.redirectTo)
    if (resetOnSuccess && !next.error) formRef.current?.reset()
    return next
  }, initialActionState)

  return (
    <form
      ref={formRef}
      action={dispatch}
      onSubmit={(event) => {
        // Submitting through the action prop would reset the fields even when the change is refused.
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        startTransition(() => dispatch(data))
      }}
      className="grid gap-4"
    >
      {children}
      <p role="alert" className="text-sm font-medium text-danger empty:hidden">
        {state.error}
      </p>
      <SubmitButton pending={pending} label={submitLabel} pendingLabel={pendingLabel} />
    </form>
  )
}
