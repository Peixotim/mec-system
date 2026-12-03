import { expect, test } from 'vitest'
import type { ServiceOrder } from '@/shared/data/model'
import { dashboardStats } from './stats'

const order = (status: ServiceOrder['status'], finishedAt: string | null = null) =>
  ({ status, finishedAt, items: [{ quantity: 2, unitPriceCents: 5000, unitCostCents: 1000 }] }) as ServiceOrder

test('counts by status and sums only what finished this month in the shop time zone', () => {
  const stats = dashboardStats(
    [
      order('open'),
      order('inProgress'),
      order('inProgress'),
      order('awaitingApproval'),
      order('finished', '2026-12-02T12:00:00Z'),
      order('finished', '2026-12-01T01:00:00Z'),
      order('finished', '2026-10-15T12:00:00Z'),
    ],
    new Date('2026-12-20T12:00:00Z'),
  )
  expect(stats).toEqual({ open: 1, awaitingApproval: 1, inProgress: 2, monthRevenueCents: 10000 })
})
