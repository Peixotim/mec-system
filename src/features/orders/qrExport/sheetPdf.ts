import { openingHours, shopAddress, shopName } from '@/shared/config'
import type { OrderDetail } from '@/shared/data/model'
import { formatDate } from '@/shared/lib/date'
import { formatMoney } from '@/shared/lib/money'
import { formatOrderNumber } from '@/shared/lib/orderNumber'
import { page, pdfWriter, right } from '@/shared/lib/pdfWriter'
import { qrInk } from './qrMatrix'
import { drawQr } from './qrPdf'

export type SheetOrder = Pick<
  OrderDetail,
  'number' | 'complaint' | 'mileageKm' | 'createdAt' | 'finishedAt' | 'vehicle' | 'owner' | 'entries' | 'items' | 'totals'
>

export function sheetPdf(order: SheetOrder, url: string) {
  const writer = pdfWriter(qrInk)
  const { doc, advance, room, style, write, rule, heading, row } = writer

  const { vehicle, owner, entries, items } = order

  style(18, true)
  advance(7)
  doc.text(shopName, page.margin, writer.y)
  doc.text(`OS ${formatOrderNumber(order.number)}`, right, writer.y, { align: 'right' })
  advance(1)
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
      advance(2)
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
  advance(6)
  drawQr(doc, url, { x: page.margin, y: writer.y, width: code, height: code })
  style(12, true)
  doc.text('Aponte a câmera para ver as fotos', page.margin + code + 6, writer.y + code / 2)
  return doc
}
