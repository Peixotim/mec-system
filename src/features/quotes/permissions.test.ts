import { expect, test } from 'vitest'
import { readDatabase } from '@/shared/data/store'
import { initialActionState } from '@/shared/lib/actionState'
import { signInAs, withSampleData } from '@/test/sampleData'
import { addItemAction } from './actions'

withSampleData()

test('a mechanic cannot change the quote, not even by calling the action', async () => {
  signInAs('mechanic')
  const order = readDatabase().orders.find((candidate) => candidate.status !== 'finished')!
  const form = new FormData()
  Object.entries({ description: 'Filtro', kind: 'part', quantity: '1', unitPrice: '10', unitCost: '' }).forEach(([key, value]) => form.set(key, value))
  expect((await addItemAction(order.id, initialActionState, form)).error).toBe('Seu acesso não permite esta ação.')
  expect(readDatabase().orders.find((candidate) => candidate.id === order.id)).toEqual(order)
})
