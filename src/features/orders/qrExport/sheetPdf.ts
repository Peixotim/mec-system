import { jsPDF } from 'jspdf'
import { openingHours, shopAddress, shopName } from '@/shared/config'
import type { OrderDetail } from '@/shared/data/model'
import { formatDate } from '@/shared/lib/date'
import { formatMoney } from '@/shared/lib/money'
import { formatOrderNumber } from '@/shared/lib/orderNumber'
import { qrInk } from './qrMatrix'
import { drawQr } from './qrPdf'

export type SheetOrder = Pick<
  OrderDetail,
  'number' | 'complaint' | 'mileageKm' | 'createdAt' | 'finishedAt' | 'vehicle' | 'owner' | 'entries' | 'items' | 'totals'
>

const swaps: [RegExp, string][] = [
  [/[‘’]/g, "'"],
  [/[“”]/g, '"'],
  [/[‐-―−]/g, '-'],
  [/→/g, '->'],
  [/…/g, '...'],
  [/•/g, '-'],
  [/\t/g, ' '],
]

const undrawable = /[^\n -~ -ÿ]/g

// The fonts built into PDF readers only draw Latin-1: anything else would garble its whole line.
// A letter beyond it keeps its plain form, so that a name is never left with holes.
export const printable = (text: string) =>
  swaps
    .reduce((result, [from, to]) => result.replace(from, to), text.normalize('NFC'))
    .replace(undrawable, (character) => character.normalize('NFD')[0].replace(undrawable, ''))

const page = { width: 210, height: 297, margin: 15 }
const width = page.width - 2 * page.margin
const right = page.width - page.margin
const columns = { quantity: page.margin + 115, unit: page.margin + 148 }
const lineOf = (size: number) => size * 0.5

export function sheetPdf(order: SheetOrder, url: string) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  doc.setTextColor(qrInk)
  let y = page.margin

  const room = (height: number) => {
    if (y + height <= page.height - page.margin) return
    doc.addPage()
    y = page.margin
  }

  const style = (size: number, bold: boolean) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal')
    doc.setFontSize(size)
  }

  const wrap = (text: string, maxWidth: number): string[] => doc.splitTextToSize(printable(text), maxWidth)

  const write = (text: string, { size = 10.5, bold = false, indent = 0 } = {}) => {
    style(size, bold)
    for (const line of wrap(text, width - indent)) {
      room(lineOf(size))
      y += lineOf(size)
      doc.text(line, page.margin + indent, y)
    }
  }

  const rule = () => {
    room(6)
    y += 3
    doc.setDrawColor(180)
    doc.line(page.margin, y, right, y)
    y += 2
  }

  const heading = (text: string) => {
    // Never leaves a title alone at the foot of a page.
    room(18)
    y += 5
    write(text, { size: 12, bold: true })
    y += 1
  }

  const row = (item: string, quantity: string, unit: string, total: string, bold = false) => {
    style(10.5, bold)
    wrap(item, 95).forEach((line, index) => {
      room(lineOf(10.5))
      y += lineOf(10.5)
      doc.text(line, page.margin, y)
      if (index) return
      doc.text(quantity, columns.quantity, y, { align: 'right' })
      doc.text(unit, columns.unit, y, { align: 'right' })
      doc.text(total, right, y, { align: 'right' })
    })
    y += 1
  }

  const { vehicle, owner, entries, items } = order

  style(18, true)
  y += 7
  doc.text(shopName, page.margin, y)
  doc.text(`OS ${formatOrderNumber(order.number)}`, right, y, { align: 'right' })
  y += 1
  write(`${shopAddress.street} · ${shopAddress.district} · ${shopAddress.city}, ${shopAddress.state}`, { size: 9.5 })
  write(`Segunda a sexta, ${openingHours.opens}h às ${openingHours.closes}h`, { size: 9.5 })
  rule()

  write(`${vehicle.brand} ${vehicle.model} ${vehicle.year} · ${vehicle.plate} · ${order.mileageKm.toLocaleString('pt-BR')} km`, {
    size: 12,
    bold: true,
  })
  write(`Cliente: ${owner.name}`)
  write(`Entrada: ${formatDate(order.createdAt)}${order.finishedAt ? `    Concluído: ${formatDate(order.finishedAt)}` : ''}`)

  heading('Relato do cliente')
  write(order.complaint)

  if (entries.length) {
    heading('O que foi feito')
    entries.forEach((entry, index) => {
      write(`${index + 1}. ${entry.title}`, { bold: true })
      if (entry.description) write(entry.description, { indent: 5 })
      y += 2
    })
  }

  if (items.length) {
    heading('Orçamento')
    row('Item', 'Qtd', 'Unitário', 'Total', true)
    for (const { description, quantity, unitPriceCents } of items)
      row(description, String(quantity), formatMoney(unitPriceCents), formatMoney(quantity * unitPriceCents))
    rule()
    row('Total', '', '', formatMoney(order.totals.priceCents), true)
  }

  const code = 40
  room(code + 6)
  y += 6
  drawQr(doc, url, { x: page.margin, y, width: code, height: code })
  style(12, true)
  doc.text('Aponte a câmera para ver as fotos', page.margin + code + 6, y + code / 2)
  return doc
}
