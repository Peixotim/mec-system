import { authorize } from '@/shared/auth/staffSession'
import { saveCustomer } from '@/shared/data/customers'
import { customerSchema } from '@/shared/data/schemas'
import type { ActionState } from '@/shared/lib/actionState'
import { attempt, parseForm } from '@/shared/lib/attempt'

export function saveCustomerAction(id: string | null, _state: ActionState, form: FormData): Promise<ActionState> {
  return attempt(async () => {
    authorize('customers.write')
    const saved = await saveCustomer(parseForm(customerSchema, form), id ?? undefined)
    if (!id) return `/customers/${saved.id}`
  })
}
