import { ChevronRight } from 'lucide-react'
import Link from 'next/link'
import type { OrderStatus } from '@/shared/data/model'
import { formatDate, relativeDay } from '@/shared/lib/date'
import { formatMoney } from '@/shared/lib/money'
import { formatOrderNumber } from '@/shared/lib/orderNumber'
import { PlateTag } from './PlateTag'
import { StageMeter } from './StageMeter'
import { StatusBadge } from './StatusBadge'
import type { ViewMode } from './ViewToggle'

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

function OrderCard({ row, now }: { row: OrderRow; now: Date }) {
  return (
    <Link href={row.href} className="press lift grid h-full content-between gap-4 rounded-xl bg-surface p-5 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <PlateTag plate={row.plate} />
        <StatusBadge status={row.status} />
      </div>
      <div className="grid min-w-0 gap-1">
        <p className="truncate font-display text-xl font-extrabold tracking-[-0.03em]">{row.title}</p>
        <p className="truncate text-sm text-muted">{row.subtitle}</p>
      </div>
      <StageMeter status={row.status} />
      <div className="flex items-end justify-between gap-3 border-t border-line pt-3 tabular-nums">
        <span className="text-sm text-muted">
          OS {formatOrderNumber(row.number)} · <span className="first-letter:uppercase">{relativeDay(row.createdAt, now)}</span>
        </span>
        <span className="font-display text-lg font-extrabold tracking-[-0.02em]">{formatMoney(row.totalCents)}</span>
      </div>
    </Link>
  )
}

const columns = '@3xl:grid-cols-[4rem_6.5rem_1fr_6rem_12rem_7rem_1rem]'

function OrderTable({ rows }: { rows: OrderRow[] }) {
  return (
    <div className="@container overflow-hidden rounded-xl bg-surface shadow-card">
      <div aria-hidden className={`hidden gap-4 border-b border-line px-5 py-3 @3xl:grid ${columns}`}>
        {['OS', 'Placa', 'Veículo', 'Abertura', 'Situação', 'Valor'].map((label) => (
          <span key={label} className={`kicker ${label === 'Valor' ? 'text-right' : ''}`}>
            {label}
          </span>
        ))}
      </div>
      <ul className="divide-y divide-line">
        {rows.map((row) => (
          <li key={row.href}>
            <Link href={row.href} className={`group grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 px-5 py-4 tabular-nums transition-colors hover:bg-subtle ${columns}`}>
              <span className="hidden font-label text-sm font-bold @3xl:block">{formatOrderNumber(row.number)}</span>
              <span className="hidden @3xl:flex">
                <PlateTag plate={row.plate} />
              </span>
              <span className="min-w-0">
                <span className="block truncate font-bold">{row.title}</span>
                <span className="block truncate text-sm text-muted">
                  <span className="@3xl:hidden">{row.plate} · </span>
                  {row.subtitle}
                </span>
              </span>
              <span className="hidden text-sm text-muted @3xl:block">{formatDate(row.createdAt)}</span>
              <span className="order-last col-span-2 flex items-center gap-2 @3xl:order-none @3xl:col-span-1">
                <StatusBadge status={row.status} />
                <span className="text-sm text-muted @3xl:hidden">
                  OS {formatOrderNumber(row.number)} · {formatDate(row.createdAt)}
                </span>
              </span>
              <span className="text-right font-display font-extrabold">{formatMoney(row.totalCents)}</span>
              <ChevronRight size={16} aria-hidden className="hidden text-muted transition-transform group-hover:translate-x-0.5 @3xl:block" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function OrderList({ rows, view = 'list' }: { rows: OrderRow[]; view?: ViewMode }) {
  if (view === 'list') return <OrderTable rows={rows} />
  const now = new Date()
  return (
    <div className="@container">
      <ul className="grid gap-3 @xl:grid-cols-2 @4xl:grid-cols-3">
        {rows.map((row, index) => (
          <li key={row.href} style={{ animationDelay: `${Math.min(index, 8) * 50}ms` }} className="animate-rise">
            <OrderCard row={row} now={now} />
          </li>
        ))}
      </ul>
    </div>
  )
}
