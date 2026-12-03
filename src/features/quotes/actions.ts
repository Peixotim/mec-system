import { addItem, removeItem } from '@/shared/data/orders'
import { itemSchema } from '@/shared/data/schemas'
import type { ActionState } from '@/shared/lib/actionState'
import { attempt, parseForm } from '@/shared/lib/attempt'

export function addItemAction(orderId: string, _state: ActionState, form: FormData): Promise<ActionState> {
  return attempt(() => addItem(orderId, parseForm(itemSchema, form)))
}

export function removeItemAction(orderId: string, itemId: string): Promise<ActionState> {
  return attempt(() => removeItem(orderId, itemId))
}
