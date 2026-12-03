'use client'

import { useRouter } from 'next/navigation'
import { startTransition, useActionState, useContext, type ReactNode } from 'react'
import { initialActionState, type ActionState } from '@/shared/lib/actionState'
import { ModalClose } from './Modal'
import { SubmitButton } from './SubmitButton'

type ActionFormProps = {
  action: (state: ActionState, form: FormData) => Promise<ActionState>
  submitLabel: string
  pendingLabel?: string
  children: ReactNode
}

export function ActionForm({ action, submitLabel, pendingLabel = 'Salvando…', children }: ActionFormProps) {
  const closeModal = useContext(ModalClose)
  const router = useRouter()
  const [state, dispatch, pending] = useActionState(async (previous: ActionState, form: FormData) => {
    const next = await action(previous, form)
    if (next.redirectTo) router.push(next.redirectTo)
    if (!next.error) closeModal?.()
    return next
  }, initialActionState)

  return (
    <form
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
