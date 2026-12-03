import { ChevronRight } from 'lucide-react'
import Link from 'next/link'
import type { ClientOrder } from '@/shared/data/clientView'
import { formatDate } from '@/shared/lib/date'
import { formatMoney } from '@/shared/lib/money'
import { formatOrderNumber } from '@/shared/lib/orderNumber'
import { panelClasses } from '@/shared/ui/panelClasses'
import { PhotoFrame } from '@/shared/ui/PhotoFrame'
import { StatusBadge } from '@/shared/ui/StatusBadge'

const photoLabels = { before: 'Antes', after: 'Depois' }

export function ClientOrderView({ order, quoteHref }: { order: ClientOrder; quoteHref: string }) {
  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center gap-2 text-sm text-muted tabular-nums">
        <StatusBadge status={order.status} />
        <span>
          OS {formatOrderNumber(order.number)} · {order.vehicle.plate} ·{' '}
          {order.finishedAt ? `concluída em ${formatDate(order.finishedAt)}` : `aberta em ${formatDate(order.createdAt)}`}
        </span>
      </div>
      <Link href={quoteHref} className={`${panelClasses} flex items-center justify-between gap-3 p-4 hover:bg-subtle`}>
        <span className="grid">
          <span className="text-sm text-muted">Total do orçamento</span>
          <span className="font-display text-3xl font-bold tracking-tight tabular-nums">{formatMoney(order.totalCents)}</span>
        </span>
        <span className="flex items-center gap-1 font-semibold text-link">
          Ver itens
          <ChevronRight size={18} aria-hidden />
        </span>
      </Link>
      <section className="grid gap-1">
        <h2 className="text-lg font-semibold">O que você relatou</h2>
        <p className="whitespace-pre-line text-muted">{order.complaint}</p>
        <p className="text-sm text-muted tabular-nums">{order.mileageKm.toLocaleString('pt-BR')} km na entrada</p>
      </section>
      <section className="grid gap-3">
        <h2 className="text-lg font-semibold">O que foi feito</h2>
        {order.entries.length === 0 && <p className="text-muted">A oficina ainda não registrou serviços.</p>}
        {order.entries.map((entry, index) => (
          <article key={index} className={`${panelClasses} grid gap-3 p-4`}>
            <div>
              <h3 className="font-semibold">{entry.title}</h3>
              {entry.description && <p className="whitespace-pre-line text-muted">{entry.description}</p>}
            </div>
            {entry.photos.length > 0 && (
              <ul className="grid grid-cols-2 gap-3">
                {[...entry.photos].sort((a, b) => b.kind.localeCompare(a.kind)).map((photo) => (
                  <li key={photo.url + photo.kind} className="grid content-start gap-1">
                    <span className="text-sm font-medium text-muted">{photoLabels[photo.kind]}</span>
                    <PhotoFrame url={photo.url} alt={`${photoLabels[photo.kind]}: ${entry.title}`} />
                  </li>
                ))}
              </ul>
            )}
          </article>
        ))}
      </section>
    </div>
  )
}
