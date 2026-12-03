import { expect, test } from 'vitest'
import type { ServiceOrder } from '@/shared/data/model'
import { dashboardStats } from './stats'

const order = (status: ServiceOrder['status'], createdAt: string, finishedAt: string | null = null, priceCents = 5000) =>
  ({ status, createdAt, finishedAt, items: [{ quantity: 2, unitPriceCents: priceCents, unitCostCents: 1000 }] }) as ServiceOrder

const now = new Date('2026-12-20T12:00:00Z')

test('counts the cars in the yard by stage', () => {
  const stats = dashboardStats(
    [order('open', '2026-12-19T12:00:00Z'), order('inProgress', '2026-12-18T12:00:00Z'), order('inProgress', '2026-12-17T12:00:00Z'), order('awaitingApproval', '2026-12-10T12:00:00Z')],
    now,
  )
  expect(stats.yard).toEqual({ open: 1, awaitingApproval: 1, inProgress: 2, total: 4 })
  expect(stats.oldestAwaitingAt).toBe('2026-12-10T12:00:00Z')
})

test('sums what finished this month in the shop time zone, with cost, margin and ticket', () => {
  const stats = dashboardStats(
    [
      order('finished', '2026-11-30T12:00:00Z', '2026-12-02T12:00:00Z'),
      order('finished', '2026-11-30T12:00:00Z', '2026-12-01T01:00:00Z', 7000),
      order('finished', '2026-11-30T12:00:00Z', '2026-11-30T23:00:00Z', 2500),
    ],
    now,
  )
  expect(stats.month).toEqual({ finished: 1, revenueCents: 10000, costCents: 2000, marginCents: 8000, ticketCents: 10000 })
  expect(stats.previousMonthRevenueCents).toBe(19000)
  expect(stats.revenueChange).toBeCloseTo(10000 / 19000 - 1)
})

test('has no ticket or change to show before anything finished', () => {
  const stats = dashboardStats([order('open', '2026-12-19T12:00:00Z')], now)
  expect(stats.month.ticketCents).toBeNull()
  expect(stats.revenueChange).toBeNull()
  expect(stats.oldestAwaitingAt).toBeNull()
})

test('keeps the totals of the latest finished orders in the order they finished', () => {
  const stats = dashboardStats(
    [
      order('finished', '2026-12-01T12:00:00Z', '2026-12-05T12:00:00Z', 3000),
      order('finished', '2026-12-01T12:00:00Z', '2026-12-03T12:00:00Z', 1000),
      order('finished', '2026-12-01T12:00:00Z', '2026-12-04T12:00:00Z', 2000),
    ],
    now,
  )
  expect(stats.recentTotalsCents).toEqual([2000, 4000, 6000])
})
