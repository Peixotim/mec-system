import { expect, test } from 'vitest'
import { withTempData } from '@/test/tempData'
import { listCustomers, saveCustomer } from './customers'
import { readDatabase, updateDatabase } from './store'

withTempData()

test('first read seeds sample data', async () => {
  const database = await readDatabase()
  expect(database.customers).toHaveLength(3)
  expect(database.vehicles).toHaveLength(4)
  expect(new Set(database.orders.map((order) => order.status)).size).toBe(4)
})

test('concurrent writes are all kept', async () => {
  await Promise.all(
    Array.from({ length: 20 }, (_, i) => saveCustomer({ name: `Load ${i}`, phone: `319000000${String(i).padStart(2, '0')}` })),
  )
  expect((await listCustomers('Load')).length).toBe(20)
})

test('a failed change writes nothing and does not block the next one', async () => {
  await expect(
    updateDatabase((database) => {
      database.customers = []
      throw new Error('boom')
    }),
  ).rejects.toThrow('boom')
  await saveCustomer({ name: 'After', phone: '31911112222' })
  expect((await listCustomers()).length).toBe(4)
})
