import type { ClientOrder } from '@/shared/data/clientView'
import { formatMoney } from '@/shared/lib/money'
import { EmptyState } from '@/shared/ui/EmptyState'
import { panelClasses } from '@/shared/ui/panelClasses'
import { itemKinds } from '../itemKinds'

export function ClientQuote({ order }: { order: ClientOrder }) {
  if (!order.items.length) {
    return <EmptyState title="Orçamento ainda não preenchido" description="A oficina vai lançar os valores aqui." />
  }

  return (
    <div className={`${panelClasses} overflow-hidden tabular-nums`}>
      <ul className="divide-y divide-line">
        {order.items.map((item, index) => (
          <li key={index} className="flex items-center gap-3 px-4 py-3">
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{item.description}</p>
              <p className="text-sm text-muted">
                {itemKinds[item.kind]} · {item.quantity} × {formatMoney(item.unitPriceCents)}
              </p>
            </div>
            <p className="font-semibold">{formatMoney(item.totalCents)}</p>
          </li>
        ))}
      </ul>
      <p className="flex items-baseline justify-between border-t border-line bg-subtle p-4">
        <span className="font-semibold">Total</span>
        <span className="font-display text-3xl font-bold tracking-tight">{formatMoney(order.totalCents)}</span>
      </p>
    </div>
  )
}
