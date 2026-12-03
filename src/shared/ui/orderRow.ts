import type { OrderSummary } from '@/shared/data/summaries'
import type { OrderRow } from './OrderList'

export function workshopOrderRow({ order, vehicle, owner, totalCents }: OrderSummary): OrderRow {
  return {
    href: `/ordens/${order.id}`,
    number: order.number,
    plate: vehicle.plate,
    title: `${vehicle.brand} ${vehicle.model} ${vehicle.year}`,
    subtitle: owner.name,
    status: order.status,
    createdAt: order.createdAt,
    totalCents,
  }
}
