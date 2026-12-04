import { change } from '@/shared/api/resource'
import type { ActionState } from '@/shared/lib/actionState'
import { attempt, fieldsOf } from '@/shared/lib/attempt'

export function saveStaffAction(id: string | null, _state: ActionState, form: FormData): Promise<ActionState> {
  return attempt(async () => {
    await change(id ? `/staff/${id}` : '/staff', { method: id ? 'PATCH' : 'POST', body: fieldsOf(form) })
  })
}

export function removeStaffAction(id: string): Promise<ActionState> {
  return attempt(() => change(`/staff/${id}`, { method: 'DELETE' }))
}
