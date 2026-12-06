import type { OrderDetail } from '@/shared/data/model'
import { formatOrderNumber } from '@/shared/lib/orderNumber'

export type PdfKind = 'qr' | 'sheet'

const slug = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '')

export function pdfFileName({ number, vehicle, owner }: Pick<OrderDetail, 'number' | 'vehicle' | 'owner'>, kind: PdfKind) {
  const [firstName] = owner.name.trim().split(/\s+/)
  const parts = [vehicle.brand, vehicle.model, firstName, 'os', formatOrderNumber(number), kind === 'qr' ? 'qr' : '']
  return `${parts.map(slug).filter(Boolean).join('_')}.pdf`
}
