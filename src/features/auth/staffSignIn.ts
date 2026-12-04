import { signIn } from '@/shared/auth/session'
import type { ActionState } from '@/shared/lib/actionState'
import { attempt, fieldsOf } from '@/shared/lib/attempt'

export function signInStaff(_state: ActionState, form: FormData): Promise<ActionState> {
  return attempt(async () => {
    await signIn('/auth/staff/login', fieldsOf(form))
    return '/dashboard'
  })
}
