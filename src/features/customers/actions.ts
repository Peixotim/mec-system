import { change } from '@/shared/api/resource'
import type { ActionState } from '@/shared/lib/actionState'
import { attempt, fieldsOf } from '@/shared/lib/attempt'

export function saveCustomerAction(id: string | null, _state: ActionState, form: FormData): Promise<ActionState> {
  return attempt(async () => {
    const saved = await change<{ id: string }>(id ? `/customers/${id}` : '/customers', {
      method: id ? 'PATCH' : 'POST',
      body: fieldsOf(form),
    })
    if (!id) return `/customers/${saved.id}`
  })
}
