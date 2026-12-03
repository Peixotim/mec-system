import { DomainError } from './errors'
import type { Database, ServiceOrder, Vehicle } from './model'
import type { VehicleInput } from './schemas'
import { updateDatabase } from './store'

type OwnedVehicleInput = VehicleInput & { customerId: string }

export type VehicleStatus = 'inService' | 'ready' | 'noOrders'

export function getVehicle(database: Database, id: string): Vehicle | null {
  return database.vehicles.find((vehicle) => vehicle.id === id) ?? null
}

export function findVehicleByPlate(database: Database, plate: string): Vehicle | null {
  return database.vehicles.find((vehicle) => vehicle.plate === plate) ?? null
}

export function listVehicles({ vehicles }: Database, customerId?: string): Vehicle[] {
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
  const vehicle = { ...input, id: crypto.randomUUID(), createdAt: new Date().toISOString() }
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
