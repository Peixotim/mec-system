import type { OrderSummary } from '@/shared/data/model'
import type { OrderRow } from './OrderList'

export function workshopOrderRow({ id, number, status, createdAt, totalCents, vehicle, owner }: OrderSummary): OrderRow {
  return {
    href: `/orders/${id}`,
    number,
    plate: vehicle.plate,
    title: `${vehicle.brand} ${vehicle.model} ${vehicle.year}`,
    subtitle: owner.name,
    status,
    createdAt,
    totalCents,
  }
}
