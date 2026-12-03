'use client'

import { AlertCircle } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { startTransition, useActionState, type ReactNode } from 'react'
import { initialActionState, type ActionState } from '@/shared/lib/actionState'
import { SubmitButton } from '@/shared/ui/SubmitButton'

type SignInFormProps = {
  action: (state: ActionState, form: FormData) => Promise<ActionState>
  submitLabel: string
  pendingLabel: string
  footnote: string
  children: ReactNode
}

export function SignInForm({ action, submitLabel, pendingLabel, footnote, children }: SignInFormProps) {
  const router = useRouter()
  const [state, dispatch, pending] = useActionState(async (previous: ActionState, form: FormData) => {
    const next = await action(previous, form)
    if (next.redirectTo) router.push(next.redirectTo)
    return next
  }, initialActionState)

  return (
    <form
      onSubmit={(event) => {
        // A plain action prop would clear what was typed even when the sign in is refused.
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        startTransition(() => dispatch(data))
      }}
      className="grid animate-rise gap-5"
    >
      {children}
      {state.error && (
        <p role="alert" className="flex animate-shake items-center gap-2 rounded-lg bg-soft px-4 py-3 text-sm font-semibold text-onsoft">
          <AlertCircle size={18} aria-hidden className="shrink-0" />
          {state.error}
        </p>
      )}
      <div className="grid gap-4 pt-1">
        <SubmitButton pending={pending} label={submitLabel} pendingLabel={pendingLabel} className="h-16 w-full lg:h-14" />
        <p className="text-center text-[13px] text-muted">{footnote}</p>
      </div>
    </form>
  )
}
