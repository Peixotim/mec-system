'use server'

import { redirect } from 'next/navigation'
import { requireMechanic } from '@/shared/auth/guards'
import { saveCustomer } from '@/shared/data/customers'
import { customerSchema } from '@/shared/data/schemas'
import type { ActionState } from '@/shared/lib/actionState'
import { attempt, parseForm } from '@/shared/lib/attempt'

export async function saveCustomerAction(id: string | null, _state: ActionState, form: FormData): Promise<ActionState> {
  await requireMechanic()
  let savedId = ''
  const result = await attempt(async () => {
    savedId = (await saveCustomer(parseForm(customerSchema, form), id ?? undefined)).id
  })
  if (!result.error && !id) redirect(`/clientes/${savedId}`)
  return result
}
