import { toClientInspection } from './inspections'
import type { Database, ServiceOrder, Vehicle } from './model'

export type ClientOrder = ReturnType<typeof toClientOrder>

// Copies allowed fields one by one so that cost never reaches the customer screens.
export function toClientOrder(order: ServiceOrder, vehicle: Vehicle) {
  const items = order.items.map((item) => ({
    description: item.description,
    kind: item.kind,
    quantity: item.quantity,
    unitPriceCents: item.unitPriceCents,
    totalCents: item.quantity * item.unitPriceCents,
  }))
  return {
    number: order.number,
    status: order.status,
    complaint: order.complaint,
    mileageKm: order.mileageKm,
    createdAt: order.createdAt,
    finishedAt: order.finishedAt,
    vehicle: { plate: vehicle.plate, brand: vehicle.brand, model: vehicle.model, year: vehicle.year },
    entries: order.entries.map((entry) => ({
      title: entry.title,
      description: entry.description,
      photos: entry.photos.map((photo) => ({ kind: photo.kind, fileName: photo.fileName })),
    })),
    items,
    inspection: order.inspection ? toClientInspection(order.inspection) : null,
    totalCents: items.reduce((total, item) => total + item.totalCents, 0),
  }
}

function clientOrder(database: Database, order: ServiceOrder | undefined, customerId?: string) {
  const vehicle = order && database.vehicles.find((candidate) => candidate.id === order.vehicleId)
  if (!order || !vehicle || (customerId && vehicle.customerId !== customerId)) return null
  return toClientOrder(order, vehicle)
}

export function clientOrderByToken(database: Database, token: string) {
  return clientOrder(database, database.orders.find((order) => order.token === token))
}

export function ownedClientOrder(database: Database, customerId: string, orderId: string) {
  return clientOrder(database, database.orders.find((order) => order.id === orderId), customerId)
}
