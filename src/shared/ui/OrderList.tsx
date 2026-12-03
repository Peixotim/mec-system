import Link from 'next/link'
import type { OrderStatus } from '@/shared/data/model'
import { formatDate } from '@/shared/lib/date'
import { formatMoney } from '@/shared/lib/money'
import { formatOrderNumber } from '@/shared/lib/orderNumber'
import { panelClasses } from './panelClasses'
import { StatusBadge } from './StatusBadge'

export type OrderRow = {
  href: string
  number: number
  plate: string
  title: string
  subtitle: string
  status: OrderStatus
  createdAt: string
  totalCents: number
}

const columns = 'lg:grid-cols-[4rem_6.5rem_1fr_6.5rem_12rem_7rem]'

export function OrderList({ rows }: { rows: OrderRow[] }) {
  return (
    <div className={`${panelClasses} overflow-hidden`}>
      <div aria-hidden className={`hidden gap-4 border-b border-line px-4 py-2.5 text-xs font-medium text-muted lg:grid ${columns}`}>
        <span>OS</span>
        <span>Placa</span>
        <span>Veículo</span>
        <span>Abertura</span>
        <span>Situação</span>
        <span className="text-right">Valor</span>
      </div>
      <ul className="divide-y divide-line">
        {rows.map((row) => (
          <li key={row.href}>
            <Link href={row.href} className={`grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-4 py-3 tabular-nums hover:bg-subtle ${columns}`}>
              <span className="hidden text-sm font-medium lg:block">{formatOrderNumber(row.number)}</span>
              <span className="hidden text-sm font-medium lg:block">{row.plate}</span>
              <span className="min-w-0">
                <span className="block truncate font-semibold">{row.title}</span>
                <span className="block truncate text-sm text-muted">
                  <span className="lg:hidden">{row.plate} · </span>
                  {row.subtitle}
                </span>
              </span>
              <span className="hidden text-sm lg:block">{formatDate(row.createdAt)}</span>
              <span className="order-last col-span-2 flex items-center gap-2 lg:order-none lg:col-span-1">
                <StatusBadge status={row.status} />
                <span className="text-sm text-muted lg:hidden">
                  OS {formatOrderNumber(row.number)} · {formatDate(row.createdAt)}
                </span>
              </span>
              <span className="text-right text-sm font-semibold">{formatMoney(row.totalCents)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
