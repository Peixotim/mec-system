import { change } from '@/shared/api/resource'
import type { OrderStatus } from '@/shared/data/model'
import type { ActionState } from '@/shared/lib/actionState'
import { attempt, fieldsOf } from '@/shared/lib/attempt'

export function openOrderAction(vehicleId: string | null, _state: ActionState, form: FormData): Promise<ActionState> {
  return attempt(async () => {
    const body = { ...fieldsOf(form), ...(vehicleId && { vehicleId }) }
    const { id } = await change<{ id: string }>('/orders', { method: 'POST', body })
    // The car is looked over with the customer still at the counter.
    return `/orders/${id}/inspection`
  })
}

export function addEntryAction(orderId: string, _state: ActionState, form: FormData): Promise<ActionState> {
  return attempt(() => change(`/orders/${orderId}/entries`, { method: 'POST', body: fieldsOf(form) }))
}

export function removeEntryAction(orderId: string, entryId: string): Promise<ActionState> {
  return attempt(() => change(`/orders/${orderId}/entries/${entryId}`, { method: 'DELETE' }))
}

export function trashOrderAction(orderId: string): Promise<ActionState> {
  return attempt(() => change(`/orders/${orderId}`, { method: 'DELETE' }))
}

export function restoreOrderAction(orderId: string): Promise<ActionState> {
  return attempt(() => change(`/orders/trash/${orderId}/restore`, { method: 'POST' }))
}

export function purgeOrderAction(orderId: string): Promise<ActionState> {
  return attempt(() => change(`/orders/trash/${orderId}`, { method: 'DELETE' }))
}

export function setStatusAction(orderId: string, from: OrderStatus, to: OrderStatus): Promise<ActionState> {
  return attempt(() => change(`/orders/${orderId}/status`, { method: 'PATCH', body: { from, to } }))
}
