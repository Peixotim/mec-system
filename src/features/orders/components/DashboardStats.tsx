import Link from 'next/link'
import { formatMoney } from '@/shared/lib/money'
import { panelClasses } from '@/shared/ui/panelClasses'
import type { dashboardStats } from '../stats'

export function DashboardStats({ stats }: { stats: ReturnType<typeof dashboardStats> }) {
  const tiles = [
    { label: 'Abertas', value: stats.open, href: '/ordens?situacao=abertas' },
    { label: 'Aguardando aprovação', value: stats.awaitingApproval, href: '/ordens?situacao=aguardando' },
    { label: 'Em execução', value: stats.inProgress, href: '/ordens?situacao=execucao' },
    { label: 'Concluído no mês', value: formatMoney(stats.monthRevenueCents), href: '/ordens?situacao=concluidas' },
  ]

  return (
    <ul className={`${panelClasses} grid grid-cols-2 gap-px overflow-hidden bg-line lg:grid-cols-4`}>
      {tiles.map((tile) => (
        <li key={tile.label} className="bg-surface">
          <Link href={tile.href} className="grid h-full content-between gap-1 p-4 hover:bg-subtle">
            <span className="text-sm text-muted">{tile.label}</span>
            <span className="font-display text-2xl font-semibold tracking-tight tabular-nums lg:text-3xl">{tile.value}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
