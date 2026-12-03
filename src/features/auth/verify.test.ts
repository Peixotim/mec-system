import { expect, test, vi } from 'vitest'
import { readDatabase } from '@/shared/data/store'
import { findVehicleByPlate } from '@/shared/data/vehicles'
import { withSampleData } from '@/test/sampleData'
import { matchCustomer } from './customerSignIn'
import { isMechanic } from './verify'

withSampleData()

test('customer matches with a formatted phone and the access code', () => {
  const database = readDatabase()
  const owner = findVehicleByPlate(database, 'ABC1D23')!.customerId
  expect(matchCustomer(database, '+55 (31) 98888-7777', '246810')).toBe(owner)
  expect(matchCustomer(database, '31988887777', '000000')).toBeNull()
  expect(matchCustomer(database, '31977776666', '246810')).toBeNull()
  expect(matchCustomer(database, 'nonsense', '')).toBeNull()
})

test('mechanic needs both configured credentials', () => {
  vi.stubEnv('MECHANIC_USER', 'joao')
  vi.stubEnv('MECHANIC_PASSWORD', 'segredo')
  expect(isMechanic('joao', 'segredo')).toBe(true)
  expect(isMechanic('joao', 'errado')).toBe(false)
  vi.stubEnv('MECHANIC_PASSWORD', '')
  expect(() => isMechanic('joao', '')).toThrow('MECHANIC_PASSWORD')
})
