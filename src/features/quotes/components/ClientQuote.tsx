import { Package, Receipt, Wrench } from 'lucide-react'
import type { ClientOrder } from '@/shared/data/clientView'
import { formatMoney } from '@/shared/lib/money'
import { EmptyState } from '@/shared/ui/EmptyState'
import { itemKinds } from '../itemKinds'

const kindIcons = { part: Package, labor: Wrench }

export function ClientQuote({ order }: { order: ClientOrder }) {
  if (!order.items.length) {
    return <EmptyState icon={Receipt} title="Orçamento ainda não preenchido" description="A oficina vai lançar os valores aqui." />
  }

  return (
    <div className="grid gap-4 tabular-nums lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-8">
      <ul className="divide-y divide-line overflow-hidden rounded-xl bg-surface shadow-card">
        {order.items.map((item, index) => {
          const Icon = kindIcons[item.kind]
          return (
            <li key={index} className="flex items-center gap-3 px-5 py-4">
              <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-md bg-subtle text-muted">
                <Icon size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-bold">{item.description}</p>
                <p className="text-sm text-muted">
                  {itemKinds[item.kind]} · {item.quantity} × {formatMoney(item.unitPriceCents)}
                </p>
              </div>
              <p className="font-display text-lg font-extrabold tracking-[-0.02em]">{formatMoney(item.totalCents)}</p>
            </li>
          )
        })}
      </ul>
      <p className="grid gap-1 rounded-xl bg-fg p-5 text-page shadow-card lg:sticky lg:top-24 [--kicker-color:color-mix(in_oklab,var(--bg-page)_72%,transparent)]">
        <span className="kicker">Total</span>
        <span className="font-display text-[2.75rem] leading-none font-extrabold tracking-[-0.045em]">{formatMoney(order.totalCents)}</span>
      </p>
    </div>
  )
}
