import { change } from '@/shared/api/resource'
import type { ClientAccess } from '@/shared/data/model'
import type { ActionState } from '@/shared/lib/actionState'
import { attempt, fieldsOf } from '@/shared/lib/attempt'

export function addItemAction(orderId: string, _state: ActionState, form: FormData): Promise<ActionState> {
  return attempt(() => change(`/orders/${orderId}/items`, { method: 'POST', body: fieldsOf(form) }))
}

export function removeItemAction(orderId: string, itemId: string): Promise<ActionState> {
  return attempt(() => change(`/orders/${orderId}/items/${itemId}`, { method: 'DELETE' }))
}

// The customer agrees from the tracking link or from their own area.
const approvePath = (access: ClientAccess) =>
  'token' in access
    ? `/track/${encodeURIComponent(access.token)}/quote/approve`
    : `/me/orders/${encodeURIComponent(access.orderId)}/quote/approve`

export function approveQuoteAction(access: ClientAccess, _state: ActionState, form: FormData): Promise<ActionState> {
  return attempt(() => change(approvePath(access), { method: 'POST', body: fieldsOf(form) }))
}

export function sendForApprovalAction(orderId: string): Promise<ActionState> {
  return attempt(() => change(`/orders/${orderId}/status`, { method: 'PATCH', body: { from: 'open', to: 'awaitingApproval' } }))
}
