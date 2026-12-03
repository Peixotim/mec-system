import { expect, test } from 'vitest'
import { withSampleData } from '@/test/sampleData'
import { DomainError } from './errors'
import type { ServiceOrder } from './model'
import { readDatabase } from './store'
import { findVehicleByPlate, saveVehicle, vehicleStatus } from './vehicles'

withSampleData()

const finished = { status: 'finished' } as ServiceOrder
const open = { status: 'open' } as ServiceOrder

test('vehicle status follows its orders', () => {
  expect(vehicleStatus([])).toBe('noOrders')
  expect(vehicleStatus([finished, open])).toBe('inService')
  expect(vehicleStatus([finished])).toBe('ready')
})

test('a plate cannot be registered twice', async () => {
  const existing = findVehicleByPlate(readDatabase(), 'ABC1D23')
  await expect(
    saveVehicle({ plate: 'ABC1D23', brand: 'Fiat', model: 'Uno', year: 2010, customerId: existing!.customerId }),
  ).rejects.toBeInstanceOf(DomainError)
})
