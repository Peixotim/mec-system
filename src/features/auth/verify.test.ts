import { expect, test, vi } from 'vitest'
import { findVehicleByPlate } from '@/shared/data/vehicles'
import { withTempData } from '@/test/tempData'
import { isMechanic, matchCustomer } from './verify'

withTempData()

test('customer matches with a formatted phone and lowercase plate', async () => {
  const owner = (await findVehicleByPlate('ABC1D23'))!.customerId
  expect(await matchCustomer('abc-1d23', '+55 (31) 98888-7777')).toBe(owner)
  expect(await matchCustomer('ABC1D23', '31900000000')).toBeNull()
  expect(await matchCustomer('nonsense', 'nonsense')).toBeNull()
})

test('mechanic needs both configured credentials', () => {
  vi.stubEnv('MECHANIC_USER', 'joao')
  vi.stubEnv('MECHANIC_PASSWORD', 'segredo')
  expect(isMechanic('joao', 'segredo')).toBe(true)
  expect(isMechanic('joao', 'errado')).toBe(false)
  vi.stubEnv('MECHANIC_PASSWORD', '')
  expect(() => isMechanic('joao', '')).toThrow('MECHANIC_PASSWORD')
})
