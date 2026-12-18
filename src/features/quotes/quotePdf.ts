import { openingHours, shopAddress, shopName } from '@/shared/config'
import { formatDate } from '@/shared/lib/date'
import { formatMoney } from '@/shared/lib/money'
import { formatOrderNumber } from '@/shared/lib/orderNumber'
import { page, pdfWriter, printable, right } from '@/shared/lib/pdfWriter'
import { slug } from '@/shared/lib/slug'
import { itemGroups, type QuoteDocument } from './quoteDocument'

const ink = '#1d1d20'
const red = '#e8121c'

export function quoteFileName({ number, vehicle, customerFirstName }: QuoteDocument) {
  const parts = [vehicle.brand, vehicle.model, customerFirstName, 'orcamento os', formatOrderNumber(number)]
  return `${parts.map(slug).filter(Boolean).join('_')}.pdf`
}

export function quotePdf(quote: QuoteDocument, url: string, issuedAt: Date) {
  const writer = pdfWriter(ink)
  const { doc, advance, room, style, write, rule, heading, row } = writer
  const { vehicle, customerFirstName, mileageKm, totalCents } = quote
  const { approvedAt, approvedBy } = quote.quote

  style(20, true)
  advance(8)
  doc.text(shopName, page.margin, writer.y)
  style(12, true)
  doc.text(`Orçamento · OS ${formatOrderNumber(quote.number)}`, right, writer.y, { align: 'right' })
  advance(2)
  write(`${shopAddress.street} · ${shopAddress.district} · ${shopAddress.city}, ${shopAddress.state}`, { size: 9.5 })
  write(`Segunda a sexta, ${openingHours.opens}h às ${openingHours.closes}h`, { size: 9.5 })
  rule(red)

  advance(2)
  write(`${vehicle.brand} ${vehicle.model} ${vehicle.year} · ${vehicle.plate} · ${mileageKm.toLocaleString('pt-BR')} km`, {
    size: 12,
    bold: true,
  })
  if (printable(customerFirstName).trim()) write(`Cliente: ${customerFirstName}`)
  write(`Emitido em ${formatDate(issuedAt.toISOString())}`)

  for (const group of itemGroups(quote.items)) {
    // A title keeps company with the column names and the first item.
    room(30)
    heading(group.label)
    row('Item', 'Qtd', 'Unitário', 'Total', true)
    for (const { description, quantity, unitPriceCents, totalCents: itemCents } of group.items)
      row(description, String(quantity), formatMoney(unitPriceCents), formatMoney(itemCents))
    rule()
    row(`Subtotal de ${group.label.toLowerCase()}`, '', '', formatMoney(group.totalCents), true)
  }

  room(34)
  advance(4)
  rule(red)
  advance(9)
  style(16, true)
  doc.text('Total', page.margin, writer.y)
  doc.setTextColor(red)
  doc.text(formatMoney(totalCents), right, writer.y, { align: 'right' })
  doc.setTextColor(ink)
  advance(4)

  if (approvedAt) write(`Aprovado por ${approvedBy} em ${formatDate(approvedAt)}`, { bold: true })
  advance(4)
  write(approvedAt ? 'Orçamento online:' : 'Veja e aprove online:', { size: 9.5, bold: true })
  style(9.5, false)
  room(6)
  advance(5)
  // On one line, so that the address stays clickable and copiable.
  doc.textWithLink(url, page.margin, writer.y, { url })
  return doc
}
