'use server'

import { requireMechanic } from '@/shared/auth/guards'
import { addItem, removeItem } from '@/shared/data/orders'
import { itemSchema } from '@/shared/data/schemas'
import type { ActionState } from '@/shared/lib/actionState'
import { attempt, parseForm } from '@/shared/lib/attempt'

export async function addItemAction(orderId: string, _state: ActionState, form: FormData): Promise<ActionState> {
  await requireMechanic()
  return attempt(() => addItem(orderId, parseForm(itemSchema, form)))
}

export async function removeItemAction(orderId: string, itemId: string): Promise<ActionState> {
  await requireMechanic()
  return attempt(() => removeItem(orderId, itemId))
}
