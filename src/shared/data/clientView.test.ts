import { expect, test } from 'vitest'
import { withTempData } from '@/test/tempData'
import { toClientOrder } from './clientView'
import { readDatabase } from './store'

withTempData()

test('client view never carries cost, phone or ids', async () => {
  const database = await readDatabase()
  const order = database.orders.find((candidate) => candidate.items.length > 0 && candidate.entries.length > 0)!
  const vehicle = database.vehicles.find((candidate) => candidate.id === order.vehicleId)!
  const view = toClientOrder(order, vehicle)
  expect(JSON.stringify(view)).not.toMatch(/cost|margin|phone|customerId|token|"id"/i)
  expect(view.totalCents).toBeGreaterThan(0)
})
