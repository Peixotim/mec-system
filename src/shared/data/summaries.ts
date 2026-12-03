import type { Customer, Database, ServiceOrder, Vehicle } from './model'
import { listOrders, orderTotals, type OrderFilter } from './orders'

export type OrderSummary = { order: ServiceOrder; vehicle: Vehicle; owner: Customer; totalCents: number }

export function listOrderSummaries(database: Database, filter?: OrderFilter): OrderSummary[] {
  return listOrders(database, filter).map((order) => {
    const vehicle = database.vehicles.find((candidate) => candidate.id === order.vehicleId)!
    const owner = database.customers.find((candidate) => candidate.id === vehicle.customerId)!
    return { order, vehicle, owner, totalCents: orderTotals(order.items).priceCents }
  })
}
