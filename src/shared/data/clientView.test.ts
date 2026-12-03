import { expect, test } from 'vitest'
import { withSampleData } from '@/test/sampleData'
import { clientOrderByToken, ownedClientOrder, toClientOrder } from './clientView'
import { readDatabase } from './store'

withSampleData()

test('client view never carries cost, phone or ids', () => {
  const database = readDatabase()
  const order = database.orders.find((candidate) => candidate.items.length > 0 && candidate.entries.length > 0)!
  const vehicle = database.vehicles.find((candidate) => candidate.id === order.vehicleId)!
  const view = toClientOrder(order, vehicle)
  expect(JSON.stringify(view)).not.toMatch(/cost|margin|phone|customerId|token|"id"/i)
  expect(view.totalCents).toBeGreaterThan(0)
})

test('a customer only reaches orders of their own vehicles', () => {
  const database = readDatabase()
  const { orders, vehicles } = database
  const owner = vehicles.find((vehicle) => vehicle.id === orders[0].vehicleId)!.customerId
  const foreign = orders.find((order) => vehicles.find((vehicle) => vehicle.id === order.vehicleId)!.customerId !== owner)!
  expect(ownedClientOrder(database, owner, orders[0].id)?.number).toBe(orders[0].number)
  expect(ownedClientOrder(database, owner, foreign.id)).toBeNull()
  expect(ownedClientOrder(database, owner, 'missing')).toBeNull()
})

test('the link of an order opens it by token only', () => {
  const database = readDatabase()
  expect(clientOrderByToken(database, database.orders[1].token)?.number).toBe(database.orders[1].number)
  expect(clientOrderByToken(database, database.orders[1].id)).toBeNull()
})
