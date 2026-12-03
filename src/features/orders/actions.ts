'use server'

import { redirect } from 'next/navigation'
import { z } from 'zod'
import { requireMechanic } from '@/shared/auth/guards'
import type { OrderStatus } from '@/shared/data/model'
import { addEntry, createIntake, createOrder, removeEntry, setStatus } from '@/shared/data/orders'
import { customerSchema, entrySchema, orderSchema, vehicleSchema } from '@/shared/data/schemas'
import type { ActionState } from '@/shared/lib/actionState'
import { attempt, parseForm } from '@/shared/lib/attempt'

export async function openOrderAction(vehicleId: string | null, _state: ActionState, form: FormData): Promise<ActionState> {
  await requireMechanic()
  let orderId = ''
  const result = await attempt(async () => {
    const order = parseForm(orderSchema, form)
    const created = vehicleId
      ? await createOrder({ ...order, vehicleId })
      : await createIntake({ order, customer: parseForm(customerSchema, form), vehicle: parseForm(vehicleSchema, form) })
    orderId = created.id
  })
  if (!result.error) redirect(`/ordens/${orderId}`)
  return result
}

export async function addEntryAction(orderId: string, _state: ActionState, form: FormData): Promise<ActionState> {
  await requireMechanic()
  return attempt(() => addEntry(orderId, parseForm(entrySchema, form)))
}

export async function removeEntryAction(orderId: string, entryId: string): Promise<ActionState> {
  await requireMechanic()
  return attempt(() => removeEntry(orderId, entryId))
}

const statusSchema = z.enum(['open', 'awaitingApproval', 'inProgress', 'finished'])

export async function setStatusAction(orderId: string, from: OrderStatus, to: OrderStatus): Promise<ActionState> {
  await requireMechanic()
  return attempt(() => setStatus(orderId, statusSchema.parse(from), statusSchema.parse(to)))
}
