import { authorize } from '@/shared/auth/staffSession'
import { vehicleSchema } from '@/shared/data/schemas'
import { saveVehicle } from '@/shared/data/vehicles'
import type { ActionState } from '@/shared/lib/actionState'
import { attempt, parseForm } from '@/shared/lib/attempt'

type Target = { id: string | null; customerId: string }

export function saveVehicleAction({ id, customerId }: Target, _state: ActionState, form: FormData): Promise<ActionState> {
  return attempt(async () => {
    authorize('customers.write')
    const saved = await saveVehicle({ ...parseForm(vehicleSchema, form), customerId }, id ?? undefined)
    if (!id) return `/vehicles/${saved.id}`
  })
}
