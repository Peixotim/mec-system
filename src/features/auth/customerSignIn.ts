import { startCustomerSession } from '@/shared/auth/customerSession'
import type { Database } from '@/shared/data/model'
import { readDatabase } from '@/shared/data/store'
import type { ActionState } from '@/shared/lib/actionState'
import { normalizePhone } from '@/shared/lib/phone'

export function matchCustomer(database: Database, phone: string, accessCode: string): string | null {
  const normalizedPhone = normalizePhone(phone)
  const customer = database.customers.find((candidate) => candidate.phone === normalizedPhone)
  return customer?.accessCode === accessCode ? customer.id : null
}

export async function signInCustomer(_state: ActionState, form: FormData): Promise<ActionState> {
  const customerId = matchCustomer(readDatabase(), String(form.get('phone') ?? ''), String(form.get('accessCode') ?? ''))
  if (!customerId) return { error: 'Celular ou código não conferem.' }
  startCustomerSession(customerId)
  return { error: null, redirectTo: '/customer' }
}
