import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeAll, beforeEach, expect, test, vi } from 'vitest'
import type { TrashedOrder } from '@/shared/data/model'
import { purgeOrderAction, restoreOrderAction } from '../actions'
import { TrashedOrderRow } from './TrashedOrderRow'

vi.mock('../actions', () => ({ restoreOrderAction: vi.fn(), purgeOrderAction: vi.fn() }))

// jsdom does not implement the dialog methods.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.setAttribute('open', '')
  }
  HTMLDialogElement.prototype.close = function close() {
    this.removeAttribute('open')
  }
})

beforeEach(() => vi.clearAllMocks())

const order = {
  id: 'order-1',
  number: 12,
  status: 'finished',
  complaint: 'Barulho no freio',
  createdAt: '2026-12-01T12:00:00Z',
  finishedAt: '2026-12-03T15:00:00Z',
  deletedAt: '2026-12-05T15:00:00Z',
  entryCount: 1,
  totalCents: 18000,
  inspection: null,
  vehicle: { id: 'vehicle-1', plate: 'ABC1D23', brand: 'Honda', model: 'Civic', year: 2019 },
  owner: { id: 'owner-1', name: 'Pedro Teste' },
} as TrashedOrder

const renderRow = () => render(<TrashedOrderRow order={order} />)

test('shows the number, the car, the customer, the total and when it was removed', () => {
  renderRow()
  expect(screen.getByText(/^OS 0012 · removida em/)).toBeInTheDocument()
  expect(screen.getByText('Honda Civic 2019')).toBeInTheDocument()
  expect(screen.getByText(/Pedro Teste/)).toBeInTheDocument()
  expect(screen.getByText('ABC1D23')).toBeInTheDocument()
  expect(screen.getByText(/180,00/)).toBeInTheDocument()
  expect(screen.getByText(/05\/12\/2026/)).toBeInTheDocument()
})

test('never mentions cost', () => {
  const { container } = renderRow()
  expect(container.textContent).not.toMatch(/custo|margem/i)
})

test('restoring asks the API for that order', async () => {
  vi.mocked(restoreOrderAction).mockResolvedValue({ error: null })
  renderRow()
  fireEvent.click(screen.getByRole('button', { name: 'Restaurar a OS 0012' }))
  await waitFor(() => expect(restoreOrderAction).toHaveBeenCalledWith('order-1'))
})

test('a refused restore says why', async () => {
  vi.mocked(restoreOrderAction).mockResolvedValue({ error: 'Seu acesso não permite esta ação.' })
  renderRow()
  fireEvent.click(screen.getByRole('button', { name: 'Restaurar a OS 0012' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Seu acesso não permite esta ação.')
})

test('erasing for good waits for the confirmation', async () => {
  vi.mocked(purgeOrderAction).mockResolvedValue({ error: null })
  renderRow()
  fireEvent.click(screen.getByRole('button', { name: 'Apagar de vez a OS 0012' }))
  expect(screen.getByRole('heading', { name: 'Apagar de vez a OS 0012?' })).toBeInTheDocument()
  expect(screen.getByText('Apaga a OS 0012 (ABC1D23), as fotos e as assinaturas. Não tem volta.')).toBeInTheDocument()
  expect(purgeOrderAction).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole('button', { name: 'Apagar' }))
  await waitFor(() => expect(purgeOrderAction).toHaveBeenCalledWith('order-1'))
})
