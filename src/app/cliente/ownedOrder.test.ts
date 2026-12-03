import { expect, test } from 'vitest'
import { readDatabase } from '@/shared/data/store'
import { withTempData } from '@/test/tempData'
import { ownedOrder } from './ownedOrder'

withTempData()

test('a customer only reaches orders of their own vehicles', async () => {
  const { orders, vehicles } = await readDatabase()
  const owner = vehicles.find((vehicle) => vehicle.id === orders[0].vehicleId)!.customerId
  const foreign = orders.find((order) => vehicles.find((vehicle) => vehicle.id === order.vehicleId)!.customerId !== owner)!
  expect((await ownedOrder(owner, orders[0].id))?.number).toBe(orders[0].number)
  expect(await ownedOrder(owner, foreign.id)).toBeNull()
  expect(await ownedOrder(owner, 'missing')).toBeNull()
})
