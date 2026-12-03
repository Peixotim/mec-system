import { expect, test } from 'vitest'
import { withTempData } from '@/test/tempData'
import { listCustomers } from './customers'
import { DomainError } from './errors'
import { addEntry, createIntake, createOrder, getOrder, listOrders, orderTotals, setStatus } from './orders'
import { findVehicleByPlate, listVehicles } from './vehicles'

withTempData()

async function newOrder() {
  const vehicle = await findVehicleByPlate('ABC1D23')
  return createOrder({ vehicleId: vehicle!.id, complaint: 'Barulho', mileageKm: 1000 })
}

const intake = {
  customer: { name: 'Marina', phone: '31988887777' },
  vehicle: { plate: 'NEW1A23', brand: 'Fiat', model: 'Uno', year: 2012 },
  order: { complaint: 'Revisão', mileageKm: 90000 },
}

test('finished order rejects changes and stays intact', async () => {
  const order = await newOrder()
  await setStatus(order.id, 'open', 'finished')
  await expect(addEntry(order.id, { title: 'x', description: '' })).rejects.toBeInstanceOf(DomainError)
  expect((await getOrder(order.id))?.entries).toEqual(order.entries)
})

test('finishing stamps the date and reopening clears it', async () => {
  const order = await newOrder()
  await setStatus(order.id, 'open', 'finished')
  expect((await getOrder(order.id))?.finishedAt).not.toBeNull()
  await setStatus(order.id, 'finished', 'inProgress')
  expect((await getOrder(order.id))?.finishedAt).toBeNull()
})

test('intake creates vehicle and order, reusing the customer with the same phone', async () => {
  const customers = (await listCustomers()).length
  const order = await createIntake(intake)
  expect((await listCustomers()).length).toBe(customers)
  expect((await findVehicleByPlate('NEW1A23'))?.id).toBe(order.vehicleId)
})

test('intake with a duplicated plate creates nothing', async () => {
  const before = [(await listCustomers()).length, (await listVehicles()).length]
  await expect(
    createIntake({ ...intake, customer: { name: 'Other', phone: '31900001111' }, vehicle: { ...intake.vehicle, plate: 'ABC1D23' } }),
  ).rejects.toBeInstanceOf(DomainError)
  expect([(await listCustomers()).length, (await listVehicles()).length]).toEqual(before)
})

test('totals multiply by quantity and expose margin', () => {
  const item = { id: '1', description: 'x', kind: 'part' as const, quantity: 2, unitPriceCents: 1000, unitCostCents: 600 }
  expect(orderTotals([item])).toEqual({ priceCents: 2000, costCents: 1200, marginCents: 800 })
})

test('a stale screen cannot undo the finish of an order', async () => {
  const order = await newOrder()
  await setStatus(order.id, 'open', 'finished')
  const finished = await getOrder(order.id)
  await expect(setStatus(order.id, 'open', 'awaitingApproval')).rejects.toBeInstanceOf(DomainError)
  expect(await getOrder(order.id)).toEqual(finished)
})

test('finishing twice keeps the first finish date', async () => {
  const order = await newOrder()
  await setStatus(order.id, 'open', 'finished')
  const finished = await getOrder(order.id)
  await setStatus(order.id, 'open', 'finished')
  expect(await getOrder(order.id)).toEqual(finished)
})

test('an order is found by the number as shown on screen', async () => {
  expect((await listOrders({ search: '0002' })).map((order) => order.number)).toEqual([2])
})
