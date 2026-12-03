import { expect, test } from 'vitest'
import { withSampleData } from '@/test/sampleData'
import { listCustomers, saveCustomer } from './customers'
import { readDatabase, resetDatabase, updateDatabase } from './store'

withSampleData()

test('first read seeds sample data', () => {
  const database = readDatabase()
  expect(database.customers).toHaveLength(3)
  expect(database.vehicles).toHaveLength(4)
  expect(new Set(database.orders.map((order) => order.status)).size).toBe(4)
})

test('concurrent writes are all kept', async () => {
  await Promise.all(
    Array.from({ length: 20 }, (_, i) => saveCustomer({ name: `Load ${i}`, phone: `319000000${String(i).padStart(2, '0')}`, accessCode: '123456' })),
  )
  expect(listCustomers(readDatabase(), 'Load').length).toBe(20)
})

test('a failed change writes nothing and does not block the next one', async () => {
  await expect(
    updateDatabase((database) => {
      database.customers = []
      throw new Error('boom')
    }),
  ).rejects.toThrow('boom')
  await saveCustomer({ name: 'After', phone: '31911112222', accessCode: '123456' })
  expect(listCustomers(readDatabase()).length).toBe(4)
})

test('a change hands out a new snapshot so screens re-render', async () => {
  const before = readDatabase()
  await saveCustomer({ name: 'Nova', phone: '31911113333', accessCode: '123456' })
  expect(readDatabase()).not.toBe(before)
  expect(before.customers).toHaveLength(3)
})

test('reset brings the sample data back', async () => {
  await saveCustomer({ name: 'Temporária', phone: '31911114444', accessCode: '123456' })
  await resetDatabase()
  expect(listCustomers(readDatabase()).map((customer) => customer.name)).not.toContain('Temporária')
})
