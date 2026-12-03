import type { OrderStatus } from '@/shared/data/model'
import { toneFills } from './Badge'
import { orderStages, orderStatuses } from './orderStatus'

export function StageMeter({ status, labeled = false }: { status: OrderStatus; labeled?: boolean }) {
  const current = orderStages.indexOf(status)
  const fill = toneFills[orderStatuses[status].tone]

  if (!labeled) {
    return (
      <span aria-hidden className="grid grid-cols-4 gap-1">
        {orderStages.map((stage, index) => (
          <span key={stage} className="h-1.5 overflow-hidden rounded-full bg-subtle">
            {index <= current && <span style={{ animationDelay: `${index * 90}ms` }} className={`block h-full origin-left animate-grow rounded-full ${fill}`} />}
          </span>
        ))}
      </span>
    )
  }

  return (
    <div className="grid gap-2.5">
      <ol aria-label="Etapas da ordem" className="grid grid-cols-4 gap-1.5">
        {orderStages.map((stage, index) => (
          <li key={stage} aria-current={index === current ? 'step' : undefined} className="h-2 overflow-hidden rounded-full bg-subtle">
            {index <= current && <span style={{ animationDelay: `${index * 90}ms` }} className={`block h-full origin-left animate-grow rounded-full ${fill}`} />}
            <span className="sr-only">{orderStatuses[stage].label}</span>
          </li>
        ))}
      </ol>
      <p aria-hidden className="flex items-baseline justify-between gap-3 text-sm">
        <span className="font-bold">{orderStatuses[status].label}</span>
        <span className="text-muted tabular-nums">
          {current + 1} de {orderStages.length}
        </span>
      </p>
    </div>
  )
}
