import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { change } from '@/shared/api/resource'
import type { ClientOrder } from '@/shared/data/model'
import { ClientQuote } from './ClientQuote'

const save = vi.fn()

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }))
vi.mock('@/shared/api/resource', () => ({ change: vi.fn() }))
vi.mock('../quotePdf', () => ({ quotePdf: vi.fn(() => ({ save })), quoteFileName: () => 'orcamento.pdf' }))

afterEach(() => vi.clearAllMocks())

const order: ClientOrder = {
  number: 42,
  status: 'awaitingApproval',
  complaint: 'Barulho no freio',
  mileageKm: 45000,
  createdAt: '2026-12-15T12:00:00Z',
  finishedAt: null,
  customerFirstName: 'João',
  quote: { revision: 3, approvedAt: null, approvedBy: null },
  vehicle: { plate: 'ABC1D23', brand: 'Honda', model: 'Civic', year: 2018 },
  entries: [],
  items: [
    { description: 'Pastilha de freio', kind: 'part', quantity: 2, unitPriceCents: 15000, totalCents: 30000 },
    { description: 'Disco de freio', kind: 'part', quantity: 1, unitPriceCents: 18000, totalCents: 18000 },
    { description: 'Troca de freios', kind: 'labor', quantity: 1, unitPriceCents: 20000, totalCents: 20000 },
  ],
  totalCents: 68000,
}

const show = (shown: ClientOrder) => render(<ClientQuote order={shown} access={{ token: 'abc' }} />)
const approveButton = () => screen.queryByRole('button', { name: 'Aprovar orçamento' })

test('groups parts and labor with subtotals and never mentions cost', () => {
  const { container } = show(order)
  expect(screen.getByRole('region', { name: 'Peças' }).textContent).toContain('480,00')
  expect(screen.getByRole('region', { name: 'Mão de obra' }).textContent).toContain('200,00')
  expect(container.textContent).toContain('680,00')
  expect(container.textContent).not.toMatch(/custo|margem/i)
})

test('a quote of parts alone shows no labor group', () => {
  show({ ...order, items: order.items.slice(0, 2), totalCents: 48000 })
  expect(screen.queryByRole('region', { name: 'Mão de obra' })).toBeNull()
})

test('asks for a name while waiting for approval', () => {
  show(order)
  expect(screen.getByLabelText('Seu nome')).toBeRequired()
  expect(approveButton()).toBeInTheDocument()
})

test('sends the name and the revision the customer read', async () => {
  show(order)
  fireEvent.change(screen.getByLabelText('Seu nome'), { target: { value: 'João' } })
  fireEvent.click(approveButton()!)
  await waitFor(() =>
    expect(change).toHaveBeenCalledWith('/track/abc/quote/approve', { method: 'POST', body: { name: 'João', revision: '3' } }),
  )
})

test('a signed in customer approves on their own route', async () => {
  render(<ClientQuote order={order} access={{ orderId: 'o1' }} />)
  fireEvent.change(screen.getByLabelText('Seu nome'), { target: { value: 'João' } })
  fireEvent.click(approveButton()!)
  await waitFor(() => expect(change).toHaveBeenCalledWith('/me/orders/o1/quote/approve', expect.anything()))
})

test('says who approved and offers no second approval', () => {
  show({ ...order, quote: { revision: 3, approvedAt: '2026-12-17T12:00:00Z', approvedBy: 'João' } })
  expect(screen.getByText('Aprovado por João em 17/12/2026')).toBeInTheDocument()
  expect(approveButton()).toBeNull()
})

test('warns when the quote changes while the customer is reading it', () => {
  const warning = 'O orçamento foi atualizado. Confira os itens e o total antes de aprovar.'
  const { rerender } = show(order)
  expect(screen.queryByText(warning)).toBeNull()
  rerender(<ClientQuote order={{ ...order, quote: { ...order.quote, revision: 4 } }} access={{ token: 'abc' }} />)
  expect(screen.getByText(warning)).toHaveAttribute('role', 'status')
})

test.each(['open', 'inProgress', 'finished'] as const)('offers no approval when %s', (status) => {
  show({ ...order, status })
  expect(approveButton()).toBeNull()
})

test('downloads the quote as a PDF', async () => {
  show(order)
  fireEvent.click(screen.getByRole('button', { name: 'Baixar PDF' }))
  await waitFor(() => expect(save).toHaveBeenCalledWith('orcamento.pdf'))
})

test('says so when the PDF cannot be made', async () => {
  save.mockImplementationOnce(() => {
    throw new Error('no memory')
  })
  show(order)
  fireEvent.click(screen.getByRole('button', { name: 'Baixar PDF' }))
  expect(await screen.findByText('Não deu para gerar o PDF. Tente de novo.')).toHaveAttribute('role', 'alert')
})

test('an empty quote says so and offers nothing', () => {
  show({ ...order, items: [], totalCents: 0 })
  expect(screen.getByText('Orçamento ainda não preenchido')).toBeInTheDocument()
  expect(screen.queryByRole('button')).toBeNull()
})
