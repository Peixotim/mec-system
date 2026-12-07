import { beforeEach, expect, test, vi } from 'vitest'
import { change } from '@/shared/api/resource'
import { initialActionState } from '@/shared/lib/actionState'
import { openOrderAction } from './actions'

vi.mock('@/shared/api/resource', () => ({ change: vi.fn() }))

beforeEach(() => {
  vi.mocked(change).mockReset()
  vi.mocked(change).mockResolvedValue({ id: 'order-1' })
})

function form() {
  const data = new FormData()
  data.set('plate', 'ABC1D23')
  data.set('complaint', 'Barulho no freio')
  return data
}

const opened = { error: null, redirectTo: '/orders/order-1/inspection' }

test('opening for a registered customer sends the customer with the car and the visit', async () => {
  const state = await openOrderAction({ customerId: 'customer-1' }, initialActionState, form())

  expect(change).toHaveBeenCalledWith('/orders', {
    method: 'POST',
    body: { plate: 'ABC1D23', complaint: 'Barulho no freio', customerId: 'customer-1' },
  })
  expect(state).toEqual(opened)
})

test('opening for a registered car sends the car with the visit', async () => {
  const state = await openOrderAction({ vehicleId: 'vehicle-1' }, initialActionState, form())

  expect(change).toHaveBeenCalledWith('/orders', {
    method: 'POST',
    body: { plate: 'ABC1D23', complaint: 'Barulho no freio', vehicleId: 'vehicle-1' },
  })
  expect(state).toEqual(opened)
})

test('opening for someone new sends only the form', async () => {
  const state = await openOrderAction(null, initialActionState, form())

  expect(change).toHaveBeenCalledWith('/orders', {
    method: 'POST',
    body: { plate: 'ABC1D23', complaint: 'Barulho no freio' },
  })
  expect(state).toEqual(opened)
})
