import type { OrderStatus, ServiceOrder } from '@/shared/data/model'
import { orderTotals } from '@/shared/data/orders'
import { shopTimeZone } from '@/shared/lib/date'

const monthKey = new Intl.DateTimeFormat('en-CA', { timeZone: shopTimeZone, year: 'numeric', month: '2-digit' })
const sparklineLength = 8

function previousMonthKey(now: Date) {
  const [year, month] = monthKey.format(now).split('-').map(Number)
  return month === 1 ? `${year - 1}-12` : `${year}-${String(month - 1).padStart(2, '0')}`
}

export function dashboardStats(orders: ServiceOrder[], now: Date) {
  const count = (status: OrderStatus) => orders.filter((order) => order.status === status).length
  const finished = orders
    .filter((order) => order.finishedAt)
    .sort((a, b) => a.finishedAt!.localeCompare(b.finishedAt!))
  const finishedIn = (key: string) => finished.filter((order) => monthKey.format(new Date(order.finishedAt!)) === key)
  const sum = (list: ServiceOrder[], part: 'priceCents' | 'costCents') => list.reduce((total, order) => total + orderTotals(order.items)[part], 0)

  const thisMonth = finishedIn(monthKey.format(now))
  const revenueCents = sum(thisMonth, 'priceCents')
  const costCents = sum(thisMonth, 'costCents')
  const previousMonthRevenueCents = sum(finishedIn(previousMonthKey(now)), 'priceCents')
  const awaiting = orders.filter((order) => order.status === 'awaitingApproval').map((order) => order.createdAt).sort()
  const yard = { open: count('open'), awaitingApproval: count('awaitingApproval'), inProgress: count('inProgress') }

  return {
    yard: { ...yard, total: yard.open + yard.awaitingApproval + yard.inProgress },
    oldestAwaitingAt: awaiting[0] ?? null,
    month: {
      finished: thisMonth.length,
      revenueCents,
      costCents,
      marginCents: revenueCents - costCents,
      ticketCents: thisMonth.length ? Math.round(revenueCents / thisMonth.length) : null,
    },
    previousMonthRevenueCents,
    revenueChange: previousMonthRevenueCents ? revenueCents / previousMonthRevenueCents - 1 : null,
    recentTotalsCents: finished.slice(-sparklineLength).map((order) => orderTotals(order.items).priceCents),
  }
}

export type DashboardStats = ReturnType<typeof dashboardStats>
