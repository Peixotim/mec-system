import { startCustomerSession } from '@/shared/auth/customerSession'
import { getCustomer } from '@/shared/data/customers'
import type { Database } from '@/shared/data/model'
import { readDatabase } from '@/shared/data/store'
import { findVehicleByPlate } from '@/shared/data/vehicles'
import type { ActionState } from '@/shared/lib/actionState'
import { normalizePhone } from '@/shared/lib/phone'
import { normalizePlate } from '@/shared/lib/plate'

export function matchCustomer(database: Database, plate: string, phone: string): string | null {
  const normalizedPlate = normalizePlate(plate)
  const normalizedPhone = normalizePhone(phone)
  if (!normalizedPlate || !normalizedPhone) return null
  const vehicle = findVehicleByPlate(database, normalizedPlate)
  const owner = vehicle && getCustomer(database, vehicle.customerId)
  return owner?.phone === normalizedPhone ? owner.id : null
}

export async function signInCustomer(_state: ActionState, form: FormData): Promise<ActionState> {
  const customerId = matchCustomer(readDatabase(), String(form.get('plate') ?? ''), String(form.get('phone') ?? ''))
  if (!customerId) return { error: 'Placa ou celular não conferem.' }
  startCustomerSession(customerId)
  return { error: null, redirectTo: '/cliente' }
}
