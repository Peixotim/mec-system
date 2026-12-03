import { expect, test, vi } from 'vitest'
import { listCustomers } from '@/shared/data/customers'
import { initialActionState } from '@/shared/lib/actionState'
import { withTempData } from '@/test/tempData'
import { saveCustomerAction } from './actions'

vi.mock('@/shared/auth/guards', () => ({ requireMechanic: vi.fn() }))
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))

withTempData()

function form(values: Record<string, string>) {
  const data = new FormData()
  Object.entries(values).forEach(([key, value]) => data.set(key, value))
  return data
}

test('an invalid phone is refused in portuguese and nothing is saved', async () => {
  const before = (await listCustomers()).length
  const result = await saveCustomerAction(null, initialActionState, form({ name: 'Ana', phone: '123' }))
  expect(result.error).toBe('Informe o celular com DDD.')
  expect((await listCustomers()).length).toBe(before)
})
