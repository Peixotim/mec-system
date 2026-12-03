import { ChevronRight, Hourglass } from 'lucide-react'
import Link from 'next/link'
import type { OrderStatus } from '@/shared/data/model'
import { relativeDay } from '@/shared/lib/date'
import { toneFills, toneStrokes } from '@/shared/ui/Badge'
import { CountUp } from '@/shared/ui/CountUp'
import { orderStatuses } from '@/shared/ui/orderStatus'
import { Ring } from '@/shared/ui/Ring'
import type { DashboardStats } from '../stats'

const stages: { status: Exclude<OrderStatus, 'finished'>; slug: string }[] = [
  { status: 'open', slug: 'abertas' },
  { status: 'awaitingApproval', slug: 'aguardando' },
  { status: 'inProgress', slug: 'execucao' },
]

export function YardCard({ stats, now }: { stats: DashboardStats; now: Date }) {
  const { yard, oldestAwaitingAt } = stats

  return (
    <section aria-labelledby="yardTitle" className="grid content-start gap-5 rounded-xl bg-surface p-5 shadow-card lg:p-6">
      <h2 id="yardTitle" className="kicker">
        No pátio
      </h2>
      <div className="flex items-center gap-5">
        <Ring segments={stages.map(({ status }) => ({ value: yard[status], stroke: toneStrokes[orderStatuses[status].tone] }))}>
          <span className="block font-display text-4xl leading-none font-extrabold tracking-[-0.04em] tabular-nums">
            <CountUp value={yard.total} kind="number" />
          </span>
          <span className="kicker mt-1 block">{yard.total === 1 ? 'carro' : 'carros'}</span>
        </Ring>
        <ul className="grid min-w-0 flex-1">
          {stages.map(({ status, slug }) => (
            <li key={status}>
              <Link href={`/ordens?situacao=${slug}`} className="press -mx-2 flex min-h-11 items-center gap-2.5 rounded-sm px-2 hover:bg-subtle">
                <span aria-hidden className={`size-2.5 shrink-0 rounded-full ${toneFills[orderStatuses[status].tone]}`} />
                <span className="min-w-0 flex-1 truncate text-sm font-semibold">{orderStatuses[status].short}</span>
                <span className="font-display text-lg font-extrabold tabular-nums">{yard[status]}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      {oldestAwaitingAt && (
        <Link href="/ordens?situacao=aguardando" className="press flex min-h-14 items-center gap-3 rounded-lg bg-warnbg px-4 text-warn">
          <Hourglass size={18} aria-hidden />
          <span className="flex-1 text-sm font-semibold">Aprovação pendente {relativeDay(oldestAwaitingAt, now)}</span>
          <ChevronRight size={18} aria-hidden />
        </Link>
      )}
    </section>
  )
}
