import { CheckCircle2, Package, Receipt, Wrench } from 'lucide-react'
import type { ClientAccess, ClientOrder } from '@/shared/data/model'
import { formatDate } from '@/shared/lib/date'
import { formatMoney } from '@/shared/lib/money'
import { EmptyState } from '@/shared/ui/EmptyState'
import { itemGroups } from '../quoteDocument'
import { ApproveQuoteForm } from './ApproveQuoteForm'
import { DownloadQuoteButton } from './DownloadQuoteButton'

const kindIcons = { part: Package, labor: Wrench }

export function ClientQuote({ order, access }: { order: ClientOrder; access: ClientAccess }) {
  if (!order.items.length) {
    return <EmptyState icon={Receipt} title="Orçamento ainda não preenchido" description="A oficina vai lançar os valores aqui." />
  }
  const { approvedAt, approvedBy, revision } = order.quote

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 tabular-nums lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-8">
      <div className="grid gap-4">
        {itemGroups(order.items).map((group, position) => {
          const Icon = kindIcons[group.kind]
          return (
            <section
              key={group.kind}
              aria-labelledby={`${group.kind}Title`}
              style={{ animationDelay: `${position * 60}ms` }}
              className="animate-rise overflow-hidden rounded-xl bg-surface shadow-card"
            >
              <div className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-4">
                <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-md bg-subtle text-muted">
                  <Icon size={18} />
                </span>
                <h2 id={`${group.kind}Title`} className="flex-1 font-display text-xl font-extrabold tracking-[-0.03em]">
                  {group.label}
                </h2>
                <p className="font-display text-lg font-extrabold tracking-[-0.02em]">{formatMoney(group.totalCents)}</p>
              </div>
              <ul className="divide-y divide-line">
                {group.items.map((item, index) => (
                  <li key={index} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-5 py-4">
                    <div className="min-w-0 flex-[1_1_10rem]">
                      <p className="font-bold wrap-anywhere">{item.description}</p>
                      <p className="text-sm text-muted">
                        {item.quantity} × {formatMoney(item.unitPriceCents)}
                      </p>
                    </div>
                    <p className="ml-auto font-bold">{formatMoney(item.totalCents)}</p>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>
      <div className="grid gap-4 lg:sticky lg:top-24">
        <p className="grid gap-1 rounded-xl bg-fg p-5 text-page shadow-card [--kicker-color:color-mix(in_oklab,var(--bg-page)_72%,transparent)]">
          <span className="kicker">Total</span>
          <span className="font-display text-[clamp(1.75rem,9vw,2.75rem)] leading-none font-extrabold tracking-[-0.045em] wrap-anywhere">
            {formatMoney(order.totalCents)}
          </span>
        </p>
        {approvedAt ? (
          <p className="flex items-center gap-3 rounded-xl bg-surface p-5 font-bold shadow-card">
            <CheckCircle2 size={22} aria-hidden className="shrink-0 text-ok" />
            Aprovado por {approvedBy} em {formatDate(approvedAt)}
          </p>
        ) : (
          order.status === 'awaitingApproval' && <ApproveQuoteForm access={access} revision={revision} />
        )}
        <DownloadQuoteButton quote={order} />
      </div>
    </div>
  )
}
