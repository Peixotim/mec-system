import { change } from '@/shared/api/resource'
import type { ActionState } from '@/shared/lib/actionState'
import { attempt, fieldsOf } from '@/shared/lib/attempt'

type Target = { id: string | null; customerId: string }

export function saveVehicleAction({ id, customerId }: Target, _state: ActionState, form: FormData): Promise<ActionState> {
  return attempt(async () => {
    const saved = await change<{ id: string }>(id ? `/vehicles/${id}` : '/vehicles', {
      method: id ? 'PATCH' : 'POST',
      body: { ...fieldsOf(form), customerId },
    })
    if (!id) return `/vehicles/${saved.id}`
  })
}
