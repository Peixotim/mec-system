import { expect, test } from 'vitest'
import type { OrderDetail } from '@/shared/data/model'
import { documentOfOrder, itemGroups, type QuoteDocument } from './quoteDocument'
import { quoteFileName, quotePdf } from './quotePdf'

const url = 'https://nippondrive.com.br/track/abc/quote'
const issuedAt = new Date('2026-12-17T12:00:00Z')

const quote: QuoteDocument = {
  number: 42,
  vehicle: { plate: 'ABC1D23', brand: 'Honda', model: 'Civic', year: 2018 },
  mileageKm: 45000,
  customerFirstName: 'João',
  items: [
    { description: 'Pastilha de freio', kind: 'part', quantity: 2, unitPriceCents: 15000, totalCents: 30000 },
    { description: 'Troca de freios', kind: 'labor', quantity: 1, unitPriceCents: 20000, totalCents: 20000 },
    { description: 'Disco de freio', kind: 'part', quantity: 1, unitPriceCents: 18000, totalCents: 18000 },
  ],
  totalCents: 68000,
  quote: { revision: 0, approvedAt: null, approvedBy: null },
}

const detail = {
  number: 42,
  vehicle: { id: 'v', plate: 'ABC1D23', brand: 'Honda', model: 'Civic', year: 2018 },
  mileageKm: 45000,
  owner: { id: 'o', name: ' João Silva ' },
  items: [{ id: 'i', description: 'Pastilha de freio', kind: 'part', quantity: 2, unitPriceCents: 15000, unitCostCents: 9731 }],
  totals: { priceCents: 30000, costCents: 19462, marginCents: 10538 },
  quote: { revision: 1, approvedAt: null, approvedBy: null },
} as OrderDetail

test('parts come before labor, each with its subtotal', () => {
  expect(itemGroups(quote.items).map(({ label, totalCents, items }) => [label, totalCents, items.length])).toEqual([
    ['Peças', 48000, 2],
    ['Mão de obra', 20000, 1],
  ])
  expect(itemGroups(quote.items.filter((item) => item.kind === 'part')).map((group) => group.label)).toEqual(['Peças'])
})

test('the pdf lists parts and labor with their subtotals', () => {
  const raw = quotePdf(quote, url, issuedAt).output()
  const expected = ['Nippon Drive', 'OS 0042', '17/12/2026', 'João', 'Honda Civic 2018', 'ABC1D23', '45.000 km']
  for (const text of [...expected, 'Peças', 'Mão de obra', 'Pastilha de freio', 'Disco de freio', 'Troca de freios', url])
    expect(raw).toContain(text)
  for (const value of [/R\$.480,00/, /R\$.200,00/, /R\$.680,00/]) expect(raw).toMatch(value)
  expect(raw).not.toMatch(/custo|margem|Aprovado/i)
})

test('an approved quote says who and when', () => {
  const approved = { ...quote, quote: { revision: 1, approvedAt: '2026-12-17T12:00:00Z', approvedBy: 'João Silva' } }
  expect(quotePdf(approved, url, issuedAt).output()).toContain('Aprovado por João Silva em 17/12/2026')
})

test('cost and surname never leave the mechanic screen', () => {
  const made = documentOfOrder(detail)
  expect(made).toMatchObject({ customerFirstName: 'João', totalCents: 30000, items: [{ totalCents: 30000 }] })
  expect(JSON.stringify(made)).not.toMatch(/cost|margin|Silva|9731/i)
})

test('the file a customer gets carries only the first name of who approved', () => {
  const approved = { ...detail, quote: { revision: 1, approvedAt: '2026-12-17T12:00:00Z', approvedBy: 'João  Silva' } }
  expect(documentOfOrder(approved).quote.approvedBy).toBe('João')
})

test('long and large items wrap onto more pages', () => {
  const big = { description: 'x'.repeat(120), kind: 'part' as const, quantity: 999, unitPriceCents: 100_000_000, totalCents: 99_900_000_000 }
  const doc = quotePdf({ ...quote, items: Array(60).fill(big) }, url, issuedAt)
  expect(doc.getNumberOfPages()).toBeGreaterThan(1)
  expect(doc.output()).not.toContain('x'.repeat(120))
})

test('the file name survives a name the fonts cannot draw', () => {
  expect(quoteFileName(quote)).toBe('honda_civic_joao_orcamento_os_0042.pdf')
  expect(quoteFileName({ ...quote, customerFirstName: '🚗' })).toBe('honda_civic_orcamento_os_0042.pdf')
  expect(quotePdf({ ...quote, customerFirstName: '🚗' }, url, issuedAt).output()).not.toContain('Cliente:')
})
