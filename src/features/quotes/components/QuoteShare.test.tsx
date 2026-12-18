import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { change } from '@/shared/api/resource'
import type { OrderDetail } from '@/shared/data/model'
import { QuoteShare } from './QuoteShare'

vi.mock('@/shared/api/resource', () => ({ change: vi.fn() }))

const url = 'https://site.test/track/t1/quote'

const order = {
  id: 'o1',
  number: 42,
  token: 't1',
  status: 'awaitingApproval',
  complaint: 'Barulho no freio',
  createdAt: '2026-12-15T12:00:00Z',
  finishedAt: null,
  entryCount: 0,
  totalCents: 0,
  inspection: null,
  entries: [],
  mileageKm: 45000,
  vehicle: { id: 'v', plate: 'ABC1D23', brand: 'Honda', model: 'Civic', year: 2018 },
  owner: { id: 'c', name: 'João Silva' },
  items: [],
  totals: { priceCents: 0 },
  quote: { revision: 1, approvedAt: null, approvedBy: null },
} as OrderDetail

function browser(features: { share?: unknown; clipboard?: unknown }) {
  Object.defineProperty(navigator, 'share', { value: features.share, configurable: true })
  Object.defineProperty(navigator, 'clipboard', { value: features.clipboard, configurable: true })
}

const show = (shown: Partial<OrderDetail> = {}, { canSend = true, reachable = true } = {}) =>
  render(<QuoteShare order={{ ...order, ...shown }} origin="https://site.test" reachable={reachable} canSend={canSend} />)
const send = () => fireEvent.click(screen.getByRole('button', { name: 'Enviar link' }))
const approvalButton = () => screen.queryByRole('button', { name: 'Enviar para aprovação' })

afterEach(() => {
  browser({})
  vi.clearAllMocks()
})

test('shares the quote link', () => {
  const share = vi.fn().mockResolvedValue(undefined)
  browser({ share })
  show()
  send()
  expect(share).toHaveBeenCalledWith({ title: 'Orçamento OS 0042 · Nippon Drive', url })
})

test('stays quiet when the share sheet is dismissed', async () => {
  const share = vi.fn().mockRejectedValue(new DOMException('closed', 'AbortError'))
  const writeText = vi.fn()
  browser({ share, clipboard: { writeText } })
  show()
  send()
  await waitFor(() => expect(share).toHaveBeenCalled())
  expect(writeText).not.toHaveBeenCalled()
  expect(screen.getByRole('status')).toBeEmptyDOMElement()
  expect(screen.queryByRole('alert')).toBeNull()
})

test('copies the link without a share sheet', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined)
  browser({ clipboard: { writeText } })
  show()
  send()
  expect(await screen.findByText('Link copiado.')).toBeInTheDocument()
  expect(writeText).toHaveBeenCalledWith(url)
})

test('copies the link when sharing fails for another reason', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined)
  browser({ share: vi.fn().mockRejectedValue(new DOMException('no', 'NotAllowedError')), clipboard: { writeText } })
  show()
  send()
  expect(await screen.findByText('Link copiado.')).toBeInTheDocument()
})

test('points at the field when the browser can neither share nor copy', async () => {
  browser({})
  show()
  send()
  expect(await screen.findByText('Selecione e copie o link acima.')).toBeInTheDocument()
  expect(screen.getByLabelText('Link do orçamento')).toHaveValue(url)
})

test('offers to see the page as the customer', () => {
  show()
  expect(screen.getByRole('link', { name: 'Ver como o cliente' })).toHaveAttribute('href', '/track/t1/quote')
})

test('warns when the link only works on this computer', () => {
  show({}, { reachable: false })
  expect(screen.getByText(/Abra o sistema pelo IP/)).toBeInTheDocument()
})

test('offers to send an open order for approval', async () => {
  show({ status: 'open' })
  expect(screen.getByText('O cliente só consegue aprovar com a ordem em Aguardando aprovação.')).toBeInTheDocument()
  fireEvent.click(approvalButton()!)
  await waitFor(() =>
    expect(change).toHaveBeenCalledWith('/orders/o1/status', { method: 'PATCH', body: { from: 'open', to: 'awaitingApproval' } }),
  )
})

test('keeps the status button from who cannot change it, and off other stages', () => {
  show({ status: 'open' }, { canSend: false })
  expect(approvalButton()).toBeNull()
})

test('offers no status button while already waiting', () => {
  show()
  expect(approvalButton()).toBeNull()
})

test('shows the approval and what would undo it', () => {
  show({ quote: { revision: 1, approvedAt: '2026-12-17T12:00:00Z', approvedBy: 'João' } })
  expect(screen.getByText('Aprovado por João em 17/12/2026')).toBeInTheDocument()
  expect(screen.getByText('Mudar itens anula a aprovação.')).toBeInTheDocument()
})
