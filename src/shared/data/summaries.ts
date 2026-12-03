import type { Customer, ServiceOrder, Vehicle } from './model'
import { listOrders, orderTotals, type OrderFilter } from './orders'
import { readDatabase } from './store'

export type OrderSummary = { order: ServiceOrder; vehicle: Vehicle; owner: Customer; totalCents: number }

export async function listOrderSummaries(filter?: OrderFilter): Promise<OrderSummary[]> {
  const orders = await listOrders(filter)
  const { vehicles, customers } = await readDatabase()
  return orders.map((order) => {
    const vehicle = vehicles.find((candidate) => candidate.id === order.vehicleId)!
    const owner = customers.find((candidate) => candidate.id === vehicle.customerId)!
    return { order, vehicle, owner, totalCents: orderTotals(order.items).priceCents }
  })
}
