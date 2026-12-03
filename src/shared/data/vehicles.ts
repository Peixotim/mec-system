import { randomUUID } from 'node:crypto'
import { DomainError } from './errors'
import type { Database, ServiceOrder, Vehicle } from './model'
import type { VehicleInput } from './schemas'
import { readDatabase, updateDatabase } from './store'

type OwnedVehicleInput = VehicleInput & { customerId: string }

export type VehicleStatus = 'inService' | 'ready' | 'noOrders'

export async function getVehicle(id: string): Promise<Vehicle | null> {
  return (await readDatabase()).vehicles.find((vehicle) => vehicle.id === id) ?? null
}

export async function findVehicleByPlate(plate: string): Promise<Vehicle | null> {
  return (await readDatabase()).vehicles.find((vehicle) => vehicle.plate === plate) ?? null
}

export async function listVehicles(customerId?: string): Promise<Vehicle[]> {
  const { vehicles } = await readDatabase()
  return customerId ? vehicles.filter((vehicle) => vehicle.customerId === customerId) : vehicles
}

function assertPlateIsFree(database: Database, plate: string, ownId?: string) {
  if (database.vehicles.some((vehicle) => vehicle.id !== ownId && vehicle.plate === plate)) {
    throw new DomainError(`A placa ${plate} já está cadastrada.`)
  }
}

export function insertVehicle(database: Database, input: OwnedVehicleInput): Vehicle {
  assertPlateIsFree(database, input.plate)
  if (!database.customers.some((customer) => customer.id === input.customerId)) {
    throw new DomainError('Cliente não encontrado.')
  }
  const vehicle = { ...input, id: randomUUID(), createdAt: new Date().toISOString() }
  database.vehicles.push(vehicle)
  return vehicle
}

export function saveVehicle(input: OwnedVehicleInput, id?: string): Promise<Vehicle> {
  return updateDatabase((database) => {
    if (!id) return insertVehicle(database, input)
    const vehicle = database.vehicles.find((candidate) => candidate.id === id)
    if (!vehicle) throw new DomainError('Veículo não encontrado.')
    assertPlateIsFree(database, input.plate, id)
    return Object.assign(vehicle, input)
  })
}

export function vehicleStatus(orders: ServiceOrder[]): VehicleStatus {
  if (orders.length === 0) return 'noOrders'
  return orders.every((order) => order.status === 'finished') ? 'ready' : 'inService'
}
