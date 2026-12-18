import { expect, test } from 'vitest'
import { printable } from '@/shared/lib/pdfWriter'
import { sheetPdf, type SheetOrder } from './sheetPdf'

const url = 'https://nippondrive.com.br/track/3f0c2a9e-5b1d-4c7a-9e2f-8d6b4a1c0e55'

const order: SheetOrder = {
  number: 12,
  complaint: 'Barulho na suspensão',
  mileageKm: 45000,
  createdAt: '2026-12-01T12:00:00Z',
  finishedAt: '2026-12-05T15:00:00Z',
  vehicle: { id: 'v', plate: 'ABC1D23', brand: 'Honda', model: 'Civic', year: 2019 },
  owner: { id: 'o', name: 'Pedro Teste' },
  entries: [{ id: 'e', title: 'Troca de bieleta', description: 'Lado direito', photos: [], createdAt: '2026-12-02T12:00:00Z' }],
  items: [{ id: 'i', description: 'Bieleta', kind: 'part', quantity: 2, unitPriceCents: 18000, unitCostCents: 9731 }],
  totals: { priceCents: 36000, costCents: 19462, marginCents: 16538 },
}

test('the sheet tells the customer what was done and what it cost them', () => {
  const raw = sheetPdf(order, url).output()
  const expected = ['Nippon Drive', 'OS 0012', 'Honda Civic 2019', 'ABC1D23', '45.000 km', 'Pedro Teste', '01/12/2026', '05/12/2026']
  for (const text of [...expected, 'Barulho na suspensão', 'Troca de bieleta', 'Lado direito', 'Bieleta', 'Orçamento', 'Aponte a câmera para ver as fotos'])
    expect(raw).toContain(text)
  expect(raw).toMatch(/R\$.180,00/)
  expect(raw).toMatch(/R\$.360,00/)
})

test('cost, margin and the site address never reach the sheet', () => {
  expect(sheetPdf(order, url).output()).not.toMatch(/97,31|194,62|165,38|Custo|margem|nippondrive\.com/i)
})

test('an order without services or quote leaves those parts out', () => {
  const raw = sheetPdf({ ...order, entries: [], items: [], totals: { priceCents: 0 } }, url).output()
  expect(raw).not.toContain('O que foi feito')
  expect(raw).not.toContain('Orçamento')
})

test('what a phone keyboard types stays readable', () => {
  expect(printable('“Freio” – ok… 👍\tsim')).toBe('"Freio" - ok...  sim')
  expect(printable('São João')).toBe('São João')
})

test('a letter or dash the font lacks falls back to the plain one', () => {
  expect(printable('Nguyễn Šimon Ćosić')).toBe('Nguyen Simon Cosic')
  expect(printable('Ar‑condicionado − ok → pronto')).toBe('Ar-condicionado - ok -> pronto')
})

test('long text wraps and long orders take more pages', () => {
  const entries = Array.from({ length: 40 }, (_, index) => ({ ...order.entries[0], id: String(index), description: 'Peça trocada e testada. '.repeat(8) }))
  const doc = sheetPdf({ ...order, complaint: 'x'.repeat(600), entries }, url)
  expect(doc.getNumberOfPages()).toBeGreaterThan(1)
  expect(doc.output()).not.toContain('x'.repeat(200))
})
