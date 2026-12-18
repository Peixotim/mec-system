import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import type { ClientOrder } from '@/shared/data/model'
import { ClientOrderView } from './ClientOrderView'

const order = (status: ClientOrder['status'], finishedAt: string | null = null) =>
  ({
    number: 7,
    status,
    complaint: 'Barulho na suspensão',
    mileageKm: 15000,
    createdAt: '2026-12-01T12:00:00Z',
    finishedAt,
    customerFirstName: 'João',
    quote: { revision: 0, approvedAt: null, approvedBy: null },
    vehicle: { plate: 'TST1E23', brand: 'Fiat', model: 'Pulse', year: 2024 },
    entries: [],
    items: [],
    totalCents: 18000,
  }) as ClientOrder

test.each([
  ['open', 'Carro recebido'],
  ['awaitingApproval', 'Orçamento pronto'],
  ['inProgress', 'Em serviço'],
] as const)('a %s order tells the customer where the car is', (status, headline) => {
  render(<ClientOrderView order={order(status)} quoteHref="/track/abc/quote" />)
  expect(screen.getByText(headline)).toBeInTheDocument()
})

test('a finished order says when it was done and links to the quote', () => {
  render(<ClientOrderView order={order('finished', '2026-12-03T15:00:00Z')} quoteHref="/track/abc/quote" />)
  expect(screen.getByText('Pronto para buscar')).toBeInTheDocument()
  expect(screen.getByText(/Concluído em 03\/12\/2026/)).toBeInTheDocument()
  expect(screen.getByRole('link', { name: /Ver itens/ })).toHaveAttribute('href', '/track/abc/quote')
})

test('waiting for approval invites to approve, and says when it is done', () => {
  const { rerender } = render(<ClientOrderView order={order('awaitingApproval')} quoteHref="/track/abc/quote" />)
  expect(screen.getByText('Confira os itens e aprove o orçamento.')).toBeInTheDocument()
  const approved = { revision: 1, approvedAt: '2026-12-17T12:00:00Z', approvedBy: 'João' }
  rerender(<ClientOrderView order={{ ...order('awaitingApproval'), quote: approved }} quoteHref="/track/abc/quote" />)
  expect(screen.getByText('Orçamento aprovado. A oficina vai iniciar o serviço.')).toBeInTheDocument()
})
