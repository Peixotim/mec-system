import { authorize } from '@/shared/auth/staffSession'
import { staffSchema } from '@/shared/data/schemas'
import { removeStaff, saveStaff } from '@/shared/data/staff'
import type { ActionState } from '@/shared/lib/actionState'
import { attempt, parseForm } from '@/shared/lib/attempt'

export function saveStaffAction(id: string | null, _state: ActionState, form: FormData): Promise<ActionState> {
  return attempt(() => {
    authorize('team.manage')
    return saveStaff(parseForm(staffSchema, form), id ?? undefined)
  })
}

export function removeStaffAction(id: string): Promise<ActionState> {
  return attempt(() => removeStaff(id, authorize('team.manage').id))
}
