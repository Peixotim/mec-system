import { ArrowUpRight, TrendingDown, TrendingUp } from 'lucide-react'
import Link from 'next/link'
import type { Dashboard } from '@/shared/data/model'
import { formatMoney } from '@/shared/lib/money'
import { CountUp } from '@/shared/ui/CountUp'
import { Sparkline } from '@/shared/ui/Sparkline'

const percent = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 0, signDisplay: 'exceptZero' })

function Change({ change }: { change: number }) {
  const Icon = change < 0 ? TrendingDown : TrendingUp
  return (
    <span className={`inline-flex h-7 items-center gap-1 rounded-full px-2.5 font-label text-xs font-bold tabular-nums ${change < 0 ? 'bg-soft text-onsoft' : 'bg-okbg text-ok'}`}>
      <Icon size={14} strokeWidth={2.75} aria-hidden />
      {percent.format(change)}
      <span className="sr-only">em relação ao mês passado</span>
    </span>
  )
}

type Props = { month: NonNullable<Dashboard['month']>; change: number | null; recentTotalsCents: number[] }

export function RevenueCard({ month, change, recentTotalsCents }: Props) {
  return (
    <section
      aria-labelledby="revenueTitle"
      className="relative grid content-between gap-6 overflow-hidden rounded-xl bg-fg p-5 text-page shadow-card [--kicker-color:color-mix(in_oklab,var(--bg-page)_72%,transparent)] [--sparkline-ring:var(--text-primary)] lg:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <h2 id="revenueTitle" className="kicker">
          Faturamento do mês
        </h2>
        <Link href="/orders?status=finished" aria-label="Ver ordens concluídas" className="press group -mt-1.5 -mr-1.5 grid size-11 place-items-center rounded-full bg-page/10 hover:bg-page/20">
          <ArrowUpRight size={20} aria-hidden className="transition-transform duration-300 group-hover:rotate-45" />
        </Link>
      </div>
      <div className="grid gap-3">
        <p className="font-display text-[clamp(2.75rem,10vw,3.75rem)] leading-none font-extrabold tracking-[-0.05em] tabular-nums">
          <CountUp value={month.revenueCents} kind="money" />
        </p>
        <p className="flex flex-wrap items-center gap-2 text-sm text-page/75">
          {change !== null && <Change change={change} />}
          {month.finished} {month.finished === 1 ? 'ordem concluída' : 'ordens concluídas'}
        </p>
      </div>
      <Sparkline values={recentTotalsCents} />
      <dl className="grid grid-cols-2 gap-4 border-t border-page/15 pt-4 tabular-nums">
        {month.marginCents !== undefined && (
          <div className="grid gap-1">
            <dt className="kicker">Sua margem</dt>
            <dd className="font-display text-xl font-extrabold tracking-[-0.03em]">{formatMoney(month.marginCents)}</dd>
          </div>
        )}
        <div className="grid gap-1">
          <dt className="kicker">Ticket médio</dt>
          <dd className="font-display text-xl font-extrabold tracking-[-0.03em]">{month.ticketCents === null ? '—' : formatMoney(month.ticketCents)}</dd>
        </div>
      </dl>
    </section>
  )
}
