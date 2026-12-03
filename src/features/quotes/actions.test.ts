import { expect, test, vi } from 'vitest'
import { getOrder } from '@/shared/data/orders'
import { readDatabase } from '@/shared/data/store'
import { initialActionState } from '@/shared/lib/actionState'
import { withTempData } from '@/test/tempData'
import { addItemAction } from './actions'

vi.mock('@/shared/auth/guards', () => ({ requireMechanic: vi.fn() }))
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))

withTempData()

test('a price that is not a number is refused and nothing is saved', async () => {
  const order = (await readDatabase()).orders.find((candidate) => candidate.status !== 'finished')!
  const form = new FormData()
  Object.entries({ description: 'Filtro', kind: 'part', quantity: '1', unitPrice: 'abc', unitCost: '' }).forEach(([key, value]) =>
    form.set(key, value),
  )
  expect((await addItemAction(order.id, initialActionState, form)).error).toBe('Informe um valor como 120,50.')
  expect(await getOrder(order.id)).toEqual(order)
})
