import { jsPDF } from 'jspdf'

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

export const page = { width: 210, height: 297, margin: 15 }
export const right = page.width - page.margin
const width = page.width - 2 * page.margin
const columns = { quantity: page.margin + 112, unit: page.margin + 143 }
const lineOf = (size: number) => size * 0.5

// An A4 sheet written from the top down, taking a new page when the next piece does not fit.
export function pdfWriter(ink: string) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  doc.setTextColor(ink)
  let y = page.margin

  const advance = (height: number) => {
    y += height
  }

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

  const rule = (color = '#b4b4b4') => {
    room(6)
    y += 3
    doc.setDrawColor(color)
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

  return {
    doc,
    get y() {
      return y
    },
    advance,
    room,
    style,
    write,
    rule,
    heading,
    row,
  }
}
