import { Package, Receipt, Trash2, Wrench } from 'lucide-react'
import type { ServiceOrder } from '@/shared/data/model'
import { orderTotals } from '@/shared/data/orders'
import { formatMoney } from '@/shared/lib/money'
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog'
import { EmptyState } from '@/shared/ui/EmptyState'
import { Meter } from '@/shared/ui/Meter'
import { removeItemAction } from '../actions'
import { itemKinds } from '../itemKinds'

const kindIcons = { part: Package, labor: Wrench }
const percent = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 0 })

export function MechanicQuote({ order, editable, showCost }: { order: ServiceOrder; editable: boolean; showCost: boolean }) {
  const totals = orderTotals(order.items)
  if (!order.items.length) {
    return <EmptyState icon={Receipt} title="Orçamento vazio" description="Adicione peças e mão de obra. O cliente vê só os preços." />
  }
  const marginShare = totals.priceCents ? totals.marginCents / totals.priceCents : 0

  return (
    <div className="grid gap-4 tabular-nums">
      <ul className="divide-y divide-line overflow-hidden rounded-xl bg-surface shadow-card">
        {order.items.map((item) => {
          const Icon = kindIcons[item.kind]
          return (
            <li key={item.id} className="flex items-center gap-3 px-5 py-4">
              <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-md bg-subtle text-muted">
                <Icon size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-bold">{item.description}</p>
                <p className="text-sm text-muted">
                  {itemKinds[item.kind]} · {item.quantity} × {formatMoney(item.unitPriceCents)}
                </p>
                {showCost && <p className="text-sm text-muted">Custo {formatMoney(item.quantity * item.unitCostCents)}</p>}
              </div>
              <p className="font-display text-lg font-extrabold tracking-[-0.02em]">{formatMoney(item.quantity * item.unitPriceCents)}</p>
              {editable && (
                <ConfirmDialog
                  trigger={<Trash2 size={18} aria-hidden />}
                  triggerLabel={`Remover ${item.description}`}
                  triggerClassName="press -mr-2 grid size-11 shrink-0 place-items-center rounded-md text-muted hover:bg-soft hover:text-onsoft"
                  title="Remover item?"
                  message={`"${item.description}" sai do orçamento.`}
                  confirmLabel="Remover"
                  action={removeItemAction.bind(null, order.id, item.id)}
                />
              )}
            </li>
          )
        })}
      </ul>
      <dl className="grid gap-5 rounded-xl bg-fg p-5 text-page shadow-card [--kicker-color:color-mix(in_oklab,var(--bg-page)_72%,transparent)] lg:p-6">
        <div className="grid gap-1">
          <dt className="kicker">Total do cliente</dt>
          <dd className="font-display text-[2.5rem] leading-none font-extrabold tracking-[-0.045em]">{formatMoney(totals.priceCents)}</dd>
        </div>
        {showCost && (
          <div className="grid gap-2">
            <Meter value={marginShare} tone="bg-ok" />
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-1">
                <dt className="kicker">Seu custo</dt>
                <dd className="font-display text-lg font-extrabold">{formatMoney(totals.costCents)}</dd>
              </div>
              <div className="grid gap-1">
                <dt className="kicker">Sua margem</dt>
                <dd className="font-display text-lg font-extrabold">
                  {formatMoney(totals.marginCents)} <span className="text-sm font-bold text-page/75">{percent.format(marginShare)}</span>
                </dd>
              </div>
            </div>
          </div>
        )}
      </dl>
    </div>
  )
}
