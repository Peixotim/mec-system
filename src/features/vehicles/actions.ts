'use server'

import { redirect } from 'next/navigation'
import { requireMechanic } from '@/shared/auth/guards'
import { vehicleSchema } from '@/shared/data/schemas'
import { saveVehicle } from '@/shared/data/vehicles'
import type { ActionState } from '@/shared/lib/actionState'
import { attempt, parseForm } from '@/shared/lib/attempt'

type Target = { id: string | null; customerId: string }

export async function saveVehicleAction({ id, customerId }: Target, _state: ActionState, form: FormData): Promise<ActionState> {
  await requireMechanic()
  let savedId = ''
  const result = await attempt(async () => {
    savedId = (await saveVehicle({ ...parseForm(vehicleSchema, form), customerId }, id ?? undefined)).id
  })
  if (!result.error && !id) redirect(`/veiculos/${savedId}`)
  return result
}
