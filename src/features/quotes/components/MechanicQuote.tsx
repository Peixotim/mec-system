import { Trash2 } from 'lucide-react'
import type { ServiceOrder } from '@/shared/data/model'
import { orderTotals } from '@/shared/data/orders'
import { formatMoney } from '@/shared/lib/money'
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog'
import { EmptyState } from '@/shared/ui/EmptyState'
import { panelClasses } from '@/shared/ui/panelClasses'
import { removeItemAction } from '../actions'
import { itemKinds } from '../itemKinds'

export function MechanicQuote({ order }: { order: ServiceOrder }) {
  const editable = order.status !== 'finished'
  const totals = orderTotals(order.items)
  if (!order.items.length) {
    return <EmptyState title="Orçamento vazio" description="Adicione peças e mão de obra. O cliente vê só os preços." />
  }

  return (
    <div className={`${panelClasses} overflow-hidden tabular-nums`}>
      <ul className="divide-y divide-line">
        {order.items.map((item) => (
          <li key={item.id} className="flex items-center gap-3 px-4 py-3">
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{item.description}</p>
              <p className="text-sm text-muted">
                {itemKinds[item.kind]} · {item.quantity} × {formatMoney(item.unitPriceCents)}
              </p>
              <p className="text-sm text-muted">Custo {formatMoney(item.quantity * item.unitCostCents)}</p>
            </div>
            <p className="font-semibold">{formatMoney(item.quantity * item.unitPriceCents)}</p>
            {editable && (
              <ConfirmDialog
                trigger={<Trash2 size={18} aria-hidden />}
                triggerLabel={`Remover ${item.description}`}
                triggerClassName="grid size-11 shrink-0 place-items-center rounded-md text-muted hover:bg-subtle hover:text-danger"
                title="Remover item?"
                message={`"${item.description}" sai do orçamento.`}
                confirmLabel="Remover"
                action={removeItemAction.bind(null, order.id, item.id)}
              />
            )}
          </li>
        ))}
      </ul>
      <dl className="grid gap-1 border-t border-line bg-subtle p-4">
        <div className="flex items-baseline justify-between">
          <dt className="font-semibold">Total do cliente</dt>
          <dd className="font-display text-3xl font-bold tracking-tight">{formatMoney(totals.priceCents)}</dd>
        </div>
        <div className="flex justify-between text-sm text-muted">
          <dt>Seu custo</dt>
          <dd>{formatMoney(totals.costCents)}</dd>
        </div>
        <div className="flex justify-between text-sm text-muted">
          <dt>Sua margem</dt>
          <dd>{formatMoney(totals.marginCents)}</dd>
        </div>
      </dl>
    </div>
  )
}
