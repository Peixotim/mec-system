import { change } from '@/shared/api/resource'
import type { ActionState } from '@/shared/lib/actionState'
import { attempt, fieldsOf } from '@/shared/lib/attempt'

export function addItemAction(orderId: string, _state: ActionState, form: FormData): Promise<ActionState> {
  return attempt(() => change(`/orders/${orderId}/items`, { method: 'POST', body: fieldsOf(form) }))
}

export function removeItemAction(orderId: string, itemId: string): Promise<ActionState> {
  return attempt(() => change(`/orders/${orderId}/items/${itemId}`, { method: 'DELETE' }))
}
