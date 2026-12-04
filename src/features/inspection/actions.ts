import { change } from '@/shared/api/resource'
import { DomainError } from '@/shared/data/errors'
import { checklistItems, type CarPart, type InspectionPhoto } from '@/shared/data/inspectionModel'
import type { ActionState } from '@/shared/lib/actionState'
import { attempt, fieldsOf } from '@/shared/lib/attempt'

const base = (orderId: string) => `/orders/${orderId}/inspection`
const secondStep = (orderId: string) => `${base(orderId)}?step=2`

// The checklist repeats names, so it is gathered by hand.
const readChecklist = (form: FormData) => ({
  ...fieldsOf(form),
  items: Object.fromEntries(checklistItems.map(({ value }) => [value, form.get(`item.${value}`) ?? undefined])),
  warningLights: form.getAll('warningLights'),
})

function signatureForm(form: FormData) {
  const [, data] = String(form.get('signature') ?? '').split('data:image/png;base64,')
  if (!data) throw new DomainError('Assine no quadro antes de enviar.')
  const bytes = Uint8Array.from(atob(data), (character) => character.charCodeAt(0))
  form.set('signature', new Blob([bytes], { type: 'image/png' }), 'signature.png')
  return form
}

export function saveChecklistAction(orderId: string, _state: ActionState, form: FormData) {
  return attempt(async () => {
    await change(base(orderId), { method: 'PUT', body: readChecklist(form) })
    return secondStep(orderId)
  })
}

export function addDamageAction(orderId: string, part: CarPart, _state: ActionState, form: FormData) {
  return attempt(async () => {
    await change(`${base(orderId)}/damages`, { method: 'POST', body: { ...fieldsOf(form), part } })
  })
}

export function removeDamageAction(orderId: string, damageId: string) {
  return attempt(() => change(`${base(orderId)}/damages/${damageId}`, { method: 'DELETE' }))
}

type PhotoTarget = { orderId: string } & Pick<InspectionPhoto, 'view' | 'damageId'>

export function addInspectionPhotoAction({ orderId, view, damageId }: PhotoTarget, form: FormData) {
  return attempt(async () => {
    form.set('view', view)
    if (damageId) form.set('damageId', damageId)
    await change(`${base(orderId)}/photos`, { method: 'POST', body: form })
  })
}

export function removeInspectionPhotoAction(orderId: string, photoId: string) {
  return attempt(() => change(`${base(orderId)}/photos/${photoId}`, { method: 'DELETE' }))
}

export function signIntakeAction(orderId: string, _state: ActionState, form: FormData) {
  return attempt(() => change(`${base(orderId)}/signature`, { method: 'POST', body: signatureForm(form) }))
}

export function saveDeliveryAction(orderId: string, _state: ActionState, form: FormData) {
  return attempt(async () => {
    await change(`${base(orderId)}/delivery`, { method: 'PUT', body: readChecklist(form) })
    return secondStep(orderId)
  })
}

export function signDeliveryAction(orderId: string, _state: ActionState, form: FormData) {
  return attempt(() => change(`${base(orderId)}/delivery/signature`, { method: 'POST', body: signatureForm(form) }))
}

export type ClientAccess = { token: string } | { orderId: string }

// The customer agrees from the tracking link or from their own area.
const confirmPath = (access: ClientAccess) =>
  'token' in access
    ? `/track/${encodeURIComponent(access.token)}/inspection/confirm`
    : `/me/orders/${encodeURIComponent(access.orderId)}/inspection/confirm`

export function confirmInspectionAction(access: ClientAccess, _state: ActionState, form: FormData) {
  return attempt(() => change(confirmPath(access), { method: 'POST', body: fieldsOf(form) }))
}
