import type { ClientOrder } from '@/shared/data/model'
import { formatDate } from '@/shared/lib/date'
import { PlateTag } from '@/shared/ui/PlateTag'

export function QuoteIntro({ order }: { order: ClientOrder }) {
  const { brand, model, year, plate } = order.vehicle
  return (
    <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <span className="font-semibold text-fg">Olá, {order.customerFirstName}.</span>
      <span>
        {brand} {model} {year}
      </span>
      <PlateTag plate={plate} />
      <span className="tabular-nums">entrada {formatDate(order.createdAt)}</span>
    </span>
  )
}
