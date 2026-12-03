import type { OrderStatus, ServiceOrder } from '@/shared/data/model'
import { orderTotals } from '@/shared/data/orders'
import { shopTimeZone } from '@/shared/lib/date'

const month = new Intl.DateTimeFormat('en-CA', { timeZone: shopTimeZone, year: 'numeric', month: '2-digit' })

export function dashboardStats(orders: ServiceOrder[], now: Date) {
  const count = (status: OrderStatus) => orders.filter((order) => order.status === status).length
  const finishedThisMonth = orders.filter(
    (order) => order.finishedAt && month.format(new Date(order.finishedAt)) === month.format(now),
  )
  return {
    open: count('open'),
    awaitingApproval: count('awaitingApproval'),
    inProgress: count('inProgress'),
    monthRevenueCents: finishedThisMonth.reduce((total, order) => total + orderTotals(order.items).priceCents, 0),
  }
}
