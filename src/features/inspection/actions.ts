import type { z } from 'zod'
import { currentCustomerId } from '@/shared/auth/customerSession'
import { authorize } from '@/shared/auth/staffSession'
import { ownedClientOrder } from '@/shared/data/clientView'
import { DomainError } from '@/shared/data/errors'
import { checklistItems, type CarPart, type InspectionPhoto } from '@/shared/data/inspectionModel'
import { acceptSchema, checklistSchema, damageSchema, deliverySchema, signerSchema } from '@/shared/data/inspectionSchemas'
import {
  acceptInspection,
  addDamage,
  addInspectionPhoto,
  removeDamage,
  removeInspectionPhoto,
  saveChecklist,
  saveDelivery,
  signDelivery,
} from '@/shared/data/inspections'
import { getOrderByToken } from '@/shared/data/orders'
import { deletePhotos, savePhoto } from '@/shared/data/photos'
import { readDatabase } from '@/shared/data/store'
import type { ActionState } from '@/shared/lib/actionState'
import { attempt, parseForm } from '@/shared/lib/attempt'

const write = () => authorize('inspection.write')

// The checklist repeats names, so it is gathered by hand before validation.
function readChecklist<T>(schema: z.ZodType<T>, form: FormData): T {
  const result = schema.safeParse({
    ...Object.fromEntries(form),
    fuelLevel: form.get('fuelLevel'),
    items: Object.fromEntries(checklistItems.map(({ value }) => [value, form.get(`item.${value}`)])),
    warningLights: form.getAll('warningLights'),
  })
  if (!result.success) throw new DomainError(result.error.issues[0].message)
  return result.data
}

async function keep<T>(bytes: Uint8Array, record: (fileName: string) => Promise<T>) {
  const fileName = await savePhoto(bytes)
  return record(fileName).catch(async (error) => {
    await deletePhotos([fileName])
    throw error
  })
}

function signatureBytes(form: FormData) {
  const [, data] = String(form.get('signature') ?? '').split('data:image/png;base64,')
  if (!data) throw new DomainError('Assine no quadro antes de enviar.')
  return Uint8Array.from(atob(data), (character) => character.charCodeAt(0))
}

const secondStep = (orderId: string) => `/orders/${orderId}/inspection?step=2`

export function saveChecklistAction(orderId: string, _state: ActionState, form: FormData) {
  return attempt(async () => {
    write()
    await saveChecklist(orderId, readChecklist(checklistSchema, form))
    return secondStep(orderId)
  })
}

export function addDamageAction(orderId: string, part: CarPart, _state: ActionState, form: FormData) {
  return attempt(() => {
    write()
    form.set('part', part)
    return addDamage(orderId, parseForm(damageSchema, form))
  })
}

export function removeDamageAction(orderId: string, damageId: string) {
  return attempt(async () => {
    write()
    await deletePhotos(await removeDamage(orderId, damageId))
  })
}

type PhotoTarget = { orderId: string } & Pick<InspectionPhoto, 'view' | 'damageId'>

export function addInspectionPhotoAction({ orderId, ...target }: PhotoTarget, form: FormData) {
  return attempt(async () => {
    write()
    const photo = form.get('photo')
    if (!(photo instanceof Blob)) throw new DomainError('Escolha uma foto.')
    await keep(new Uint8Array(await photo.arrayBuffer()), (fileName) => addInspectionPhoto(orderId, { ...target, fileName }))
  })
}

export function removeInspectionPhotoAction(orderId: string, photoId: string) {
  return attempt(async () => {
    write()
    await deletePhotos(await removeInspectionPhoto(orderId, photoId))
  })
}

export function signIntakeAction(orderId: string, _state: ActionState, form: FormData) {
  return attempt(async () => {
    write()
    const signer = parseForm(acceptSchema, form)
    await keep(signatureBytes(form), (signature) => acceptInspection(orderId, { ...signer, signature, by: 'signature' }))
  })
}

export function saveDeliveryAction(orderId: string, _state: ActionState, form: FormData) {
  return attempt(async () => {
    write()
    await saveDelivery(orderId, readChecklist(deliverySchema, form))
    return secondStep(orderId)
  })
}

export function signDeliveryAction(orderId: string, _state: ActionState, form: FormData) {
  return attempt(async () => {
    write()
    const { name } = parseForm(signerSchema, form)
    await keep(signatureBytes(form), (signature) => signDelivery(orderId, { name, signature }))
  })
}

export type ClientAccess = { token: string } | { orderId: string }

// The customer agrees from the tracking link or from their own area.
function clientOrderId(access: ClientAccess) {
  const database = readDatabase()
  if ('token' in access) {
    const order = getOrderByToken(database, access.token)
    if (order) return order.id
  } else {
    const customerId = currentCustomerId()
    if (customerId && ownedClientOrder(database, customerId, access.orderId)) return access.orderId
  }
  throw new DomainError('Vistoria não encontrada.')
}

export function confirmInspectionAction(access: ClientAccess, _state: ActionState, form: FormData) {
  return attempt(() => {
    const signer = parseForm(acceptSchema, form)
    return acceptInspection(clientOrderId(access), { ...signer, by: 'link' })
  })
}
