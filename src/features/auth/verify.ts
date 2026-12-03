import { createHash, timingSafeEqual } from 'node:crypto'
import { getCustomer } from '@/shared/data/customers'
import { findVehicleByPlate } from '@/shared/data/vehicles'
import { normalizePhone } from '@/shared/lib/phone'
import { normalizePlate } from '@/shared/lib/plate'
import { requiredEnv } from '@/shared/auth/env'

const digest = (value: string) => createHash('sha256').update(value).digest()
const same = (a: string, b: string) => timingSafeEqual(digest(a), digest(b))

export function isMechanic(user: string, password: string): boolean {
  const userMatches = same(user, requiredEnv('MECHANIC_USER'))
  const passwordMatches = same(password, requiredEnv('MECHANIC_PASSWORD'))
  return userMatches && passwordMatches
}

export async function matchCustomer(plate: string, phone: string): Promise<string | null> {
  const normalizedPlate = normalizePlate(plate)
  const normalizedPhone = normalizePhone(phone)
  if (!normalizedPlate || !normalizedPhone) return null
  const vehicle = await findVehicleByPlate(normalizedPlate)
  const owner = vehicle ? await getCustomer(vehicle.customerId) : null
  return owner?.phone === normalizedPhone ? owner.id : null
}
