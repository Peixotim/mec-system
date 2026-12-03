import { expect, test } from 'vitest'
import { listCustomers } from '@/shared/data/customers'
import { readDatabase } from '@/shared/data/store'
import { initialActionState } from '@/shared/lib/actionState'
import { withSampleData } from '@/test/sampleData'
import { saveCustomerAction } from './actions'


withSampleData()

function form(values: Record<string, string>) {
  const data = new FormData()
  Object.entries(values).forEach(([key, value]) => data.set(key, value))
  return data
}

test('an invalid phone is refused in portuguese and nothing is saved', async () => {
  const before = listCustomers(readDatabase()).length
  const result = await saveCustomerAction(null, initialActionState, form({ name: 'Ana', phone: '123' }))
  expect(result.error).toBe('Informe o celular com DDD.')
  expect(listCustomers(readDatabase()).length).toBe(before)
})
