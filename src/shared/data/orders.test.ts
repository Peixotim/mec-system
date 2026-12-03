import { expect, test } from 'vitest'
import { withSampleData } from '@/test/sampleData'
import { listCustomers } from './customers'
import { DomainError } from './errors'
import { addEntry, addPhoto, createIntake, createOrder, getOrder, listOrders, orderTotals, removeEntry, setStatus } from './orders'
import { readDatabase } from './store'
import { findVehicleByPlate, listVehicles } from './vehicles'

withSampleData()

const current = (orderId: string) => getOrder(readDatabase(), orderId)

function newOrder() {
  const vehicle = findVehicleByPlate(readDatabase(), 'ABC1D23')
  return createOrder({ vehicleId: vehicle!.id, complaint: 'Barulho', mileageKm: 1000 })
}

const intake = {
  customer: { name: 'Marina', phone: '31988887777', accessCode: '123456' },
  vehicle: { plate: 'NEW1A23', brand: 'Fiat', model: 'Uno', year: 2012 },
  order: { complaint: 'Revisão', mileageKm: 90000 },
}

test('finished order rejects changes and stays intact', async () => {
  const order = await newOrder()
  await setStatus(order.id, 'open', 'finished')
  await expect(addEntry(order.id, { title: 'x', description: '' })).rejects.toBeInstanceOf(DomainError)
  expect(current(order.id)?.entries).toEqual(order.entries)
})

test('finishing stamps the date and reopening clears it', async () => {
  const order = await newOrder()
  await setStatus(order.id, 'open', 'finished')
  expect(current(order.id)?.finishedAt).not.toBeNull()
  await setStatus(order.id, 'finished', 'inProgress')
  expect(current(order.id)?.finishedAt).toBeNull()
})

test('intake creates vehicle and order, reusing the customer with the same phone', async () => {
  const customers = listCustomers(readDatabase()).length
  const order = await createIntake(intake)
  expect(listCustomers(readDatabase()).length).toBe(customers)
  expect(findVehicleByPlate(readDatabase(), 'NEW1A23')?.id).toBe(order.vehicleId)
})

test('intake with a duplicated plate creates nothing', async () => {
  const counts = () => [listCustomers(readDatabase()).length, listVehicles(readDatabase()).length]
  const before = counts()
  await expect(
    createIntake({ ...intake, customer: { name: 'Other', phone: '31900001111', accessCode: '123456' }, vehicle: { ...intake.vehicle, plate: 'ABC1D23' } }),
  ).rejects.toBeInstanceOf(DomainError)
  expect(counts()).toEqual(before)
})

test('totals multiply by quantity and expose margin', () => {
  const item = { id: '1', description: 'x', kind: 'part' as const, quantity: 2, unitPriceCents: 1000, unitCostCents: 600 }
  expect(orderTotals([item])).toEqual({ priceCents: 2000, costCents: 1200, marginCents: 800 })
})

test('a stale screen cannot undo the finish of an order', async () => {
  const order = await newOrder()
  await setStatus(order.id, 'open', 'finished')
  const finished = current(order.id)
  await expect(setStatus(order.id, 'open', 'awaitingApproval')).rejects.toBeInstanceOf(DomainError)
  expect(current(order.id)).toEqual(finished)
})

test('finishing twice keeps the first finish date', async () => {
  const order = await newOrder()
  await setStatus(order.id, 'open', 'finished')
  const finished = current(order.id)
  await setStatus(order.id, 'open', 'finished')
  expect(current(order.id)).toEqual(finished)
})

test('an order is found by the number as shown on screen', () => {
  expect(listOrders(readDatabase(), { search: '0002' }).map((order) => order.number)).toEqual([2])
})

test('removing a service hands back its photo files to delete', async () => {
  const order = await newOrder()
  await addEntry(order.id, { title: 'Freio', description: '' })
  const entryId = current(order.id)!.entries[0].id
  await addPhoto(order.id, entryId, 'before', 'photo.jpg')
  expect(await removeEntry(order.id, entryId)).toEqual(['photo.jpg'])
  expect(current(order.id)?.entries).toEqual([])
})
