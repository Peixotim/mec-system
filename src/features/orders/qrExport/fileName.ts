import type { OrderDetail } from '@/shared/data/model'
import { formatOrderNumber } from '@/shared/lib/orderNumber'
import { slug } from '@/shared/lib/slug'

export type PdfKind = 'qr' | 'sheet'

export function pdfFileName({ number, vehicle, owner }: Pick<OrderDetail, 'number' | 'vehicle' | 'owner'>, kind: PdfKind) {
  const [firstName] = owner.name.trim().split(/\s+/)
  const parts = [vehicle.brand, vehicle.model, firstName, 'os', formatOrderNumber(number), kind === 'qr' ? 'qr' : '']
  return `${parts.map(slug).filter(Boolean).join('_')}.pdf`
}
