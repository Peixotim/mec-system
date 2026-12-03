import { render } from '@testing-library/react'
import { expect, test } from 'vitest'
import type { ClientOrder } from '@/shared/data/clientView'
import { ClientQuote } from './ClientQuote'

test('client quote shows the total and never mentions cost or margin', () => {
  const order = {
    items: [{ description: 'Bateria', kind: 'part', quantity: 2, unitPriceCents: 24000, totalCents: 48000 }],
    totalCents: 48000,
  } as ClientOrder
  const { container } = render(<ClientQuote order={order} />)
  expect(container.textContent).toContain('480,00')
  expect(container.textContent).not.toMatch(/custo|margem/i)
})
