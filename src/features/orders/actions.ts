import { z } from 'zod'
import type { OrderStatus } from '@/shared/data/model'
import { addEntry, createIntake, createOrder, removeEntry, setStatus } from '@/shared/data/orders'
import { deletePhotos } from '@/shared/data/photos'
import { customerSchema, entrySchema, orderSchema, vehicleSchema } from '@/shared/data/schemas'
import type { ActionState } from '@/shared/lib/actionState'
import { attempt, parseForm } from '@/shared/lib/attempt'

export function openOrderAction(vehicleId: string | null, _state: ActionState, form: FormData): Promise<ActionState> {
  return attempt(async () => {
    const order = parseForm(orderSchema, form)
    const created = vehicleId
      ? await createOrder({ ...order, vehicleId })
      : await createIntake({ order, customer: parseForm(customerSchema, form), vehicle: parseForm(vehicleSchema, form) })
    return `/ordens/${created.id}`
  })
}

export function addEntryAction(orderId: string, _state: ActionState, form: FormData): Promise<ActionState> {
  return attempt(() => addEntry(orderId, parseForm(entrySchema, form)))
}

export function removeEntryAction(orderId: string, entryId: string): Promise<ActionState> {
  return attempt(async () => deletePhotos(await removeEntry(orderId, entryId)))
}

const statusSchema = z.enum(['open', 'awaitingApproval', 'inProgress', 'finished'])

export function setStatusAction(orderId: string, from: OrderStatus, to: OrderStatus): Promise<ActionState> {
  return attempt(() => setStatus(orderId, statusSchema.parse(from), statusSchema.parse(to)))
}
