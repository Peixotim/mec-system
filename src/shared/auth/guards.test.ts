import { expect, test, vi } from 'vitest'
import { findVehicleByPlate } from '@/shared/data/vehicles'
import { withTempData } from '@/test/tempData'
import { requireCustomer } from './guards'
import { signSession } from './session'

let token = ''
vi.mock('next/headers', () => ({ cookies: async () => ({ get: () => ({ value: token }) }), headers: vi.fn() }))
vi.mock('next/navigation', () => ({
  redirect: (path: string) => {
    throw new Error(`redirect ${path}`)
  },
}))

withTempData()

const sessionFor = (customerId: string) => signSession({ role: 'customer', customerId }, 'secret', Date.now() + 60_000)

test('a session for a customer that no longer exists goes back to sign in', async () => {
  vi.stubEnv('SESSION_SECRET', 'secret')
  const owner = (await findVehicleByPlate('ABC1D23'))!.customerId
  token = sessionFor(owner)
  await expect(requireCustomer()).resolves.toBe(owner)
  token = sessionFor('gone')
  await expect(requireCustomer()).rejects.toThrow('redirect /cliente/entrar')
})
