import { expect, test, vi } from 'vitest'
import { readDatabase } from '@/shared/data/store'
import { findVehicleByPlate } from '@/shared/data/vehicles'
import { withSampleData } from '@/test/sampleData'
import { matchCustomer } from './customerSignIn'
import { isMechanic } from './verify'

withSampleData()

test('customer matches with a formatted phone and lowercase plate', async () => {
  const database = readDatabase()
  const owner = findVehicleByPlate(database, 'ABC1D23')!.customerId
  expect(matchCustomer(database, 'abc-1d23', '+55 (31) 98888-7777')).toBe(owner)
  expect(matchCustomer(database, 'ABC1D23', '31900000000')).toBeNull()
  expect(matchCustomer(database, 'nonsense', 'nonsense')).toBeNull()
})

test('mechanic needs both configured credentials', () => {
  vi.stubEnv('MECHANIC_USER', 'joao')
  vi.stubEnv('MECHANIC_PASSWORD', 'segredo')
  expect(isMechanic('joao', 'segredo')).toBe(true)
  expect(isMechanic('joao', 'errado')).toBe(false)
  vi.stubEnv('MECHANIC_PASSWORD', '')
  expect(() => isMechanic('joao', '')).toThrow('MECHANIC_PASSWORD')
})
