import type { ServiceOrder, Vehicle } from './model'
import { photoUrl } from './photos'

export type ClientOrder = ReturnType<typeof toClientOrder>

// Copies allowed fields one by one so that cost can never leak through a spread.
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
      photos: entry.photos.map((photo) => ({ kind: photo.kind, url: photoUrl(photo.fileName) })),
    })),
    items,
    totalCents: items.reduce((total, item) => total + item.totalCents, 0),
  }
}
