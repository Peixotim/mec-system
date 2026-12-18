import { ArrowRight, CalendarDays, Gauge, Wrench } from 'lucide-react'
import Link from 'next/link'
import type { ClientOrder, OrderStatus } from '@/shared/data/model'
import { formatDate } from '@/shared/lib/date'
import { formatMoney } from '@/shared/lib/money'
import { toneChips } from '@/shared/ui/Badge'
import { EmptyState } from '@/shared/ui/EmptyState'
import { orderStatuses } from '@/shared/ui/orderStatus'
import { PhotoFrame } from '@/shared/ui/PhotoFrame'
import { Section } from '@/shared/ui/Section'
import { StageMeter } from '@/shared/ui/StageMeter'

const photoLabels = { before: 'Antes', after: 'Depois' }

const nextSteps: Record<OrderStatus, { headline: string; text: (order: ClientOrder) => string }> = {
  open: { headline: 'Carro recebido', text: () => 'A oficina está avaliando o que precisa ser feito.' },
  awaitingApproval: {
    headline: 'Orçamento pronto',
    text: (order) => (order.quote.approvedAt ? 'Orçamento aprovado. A oficina vai iniciar o serviço.' : 'Confira os itens e aprove o orçamento.'),
  },
  inProgress: { headline: 'Em serviço', text: () => 'O serviço está sendo feito. Cada etapa aparece aqui, com foto.' },
  finished: { headline: 'Pronto para buscar', text: (order) => `Concluído em ${formatDate(order.finishedAt!)}.` },
}

export function ClientOrderView({ order, quoteHref }: { order: ClientOrder; quoteHref: string }) {
  const step = nextSteps[order.status]
  const { icon: StatusIcon, tone } = orderStatuses[order.status]

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] lg:items-start lg:gap-8">
      <div className="grid gap-5 lg:sticky lg:top-24">
        <section aria-labelledby="stepTitle" className="grid animate-rise gap-5 rounded-xl bg-surface p-5 shadow-card">
          <div className="flex items-start gap-4">
            <span aria-hidden className={`grid size-12 shrink-0 place-items-center rounded-lg ${toneChips[tone]}`}>
              <StatusIcon size={22} />
            </span>
            <div className="grid gap-1">
              <h2 id="stepTitle" className="font-display text-2xl leading-tight font-extrabold tracking-[-0.03em]">
                {step.headline}
              </h2>
              <p className="text-muted">{step.text(order)}</p>
            </div>
          </div>
          <StageMeter status={order.status} labeled />
        </section>

        <Link
          href={quoteHref}
          style={{ animationDelay: '60ms' }}
          className="press lift group grid animate-rise gap-4 rounded-xl bg-fg p-5 text-page shadow-card [--kicker-color:color-mix(in_oklab,var(--bg-page)_72%,transparent)]"
        >
          <span className="kicker">Total do orçamento</span>
          <span className="font-display text-[2.75rem] leading-none font-extrabold tracking-[-0.045em] tabular-nums">{formatMoney(order.totalCents)}</span>
          <span className="flex items-center justify-between gap-3 border-t border-page/15 pt-4 font-bold">
            {order.items.length ? `Ver itens · ${order.items.length}` : 'Ver itens'}
            <span className="grid size-10 place-items-center rounded-full bg-page/10 transition-transform group-hover:translate-x-0.5">
              <ArrowRight size={18} aria-hidden />
            </span>
          </span>
        </Link>

        <section aria-labelledby="complaintTitle" style={{ animationDelay: '120ms' }} className="grid animate-rise gap-3 rounded-xl bg-surface p-5 shadow-card">
          <h2 id="complaintTitle" className="kicker">
            O que você relatou
          </h2>
          <p className="font-display text-lg leading-snug font-bold tracking-[-0.02em] whitespace-pre-line">{order.complaint}</p>
          <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted tabular-nums">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays size={15} aria-hidden />
              Entrada em {formatDate(order.createdAt)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Gauge size={15} aria-hidden />
              {order.mileageKm.toLocaleString('pt-BR')} km
            </span>
          </p>
        </section>
      </div>

      <Section title="O que foi feito" count={order.entries.length || undefined}>
        {order.entries.length === 0 ? (
          <EmptyState icon={Wrench} title="Nada registrado ainda" description="A oficina ainda não registrou serviços. As fotos aparecem aqui." />
        ) : (
          <ol className="grid gap-4">
            {order.entries.map((entry, index) => (
              <li key={index} className="grid gap-4 rounded-xl bg-surface p-5 shadow-card">
                <div className="flex items-start gap-3">
                  <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-fg font-label text-sm font-bold text-page tabular-nums">
                    {index + 1}
                  </span>
                  <div className="grid min-w-0 gap-1 pt-1">
                    <h3 className="font-display text-lg leading-tight font-extrabold tracking-[-0.02em]">{entry.title}</h3>
                    {entry.description && <p className="whitespace-pre-line text-muted">{entry.description}</p>}
                  </div>
                </div>
                {entry.photos.length > 0 && (
                  <ul className="grid grid-cols-2 gap-3">
                    {[...entry.photos]
                      .sort((a, b) => b.kind.localeCompare(a.kind))
                      .map((photo) => (
                        <li key={photo.id} className="grid content-start gap-2">
                          <span className="kicker">{photoLabels[photo.kind]}</span>
                          <PhotoFrame src={photo.url} alt={`${photoLabels[photo.kind]}: ${entry.title}`} />
                        </li>
                      ))}
                  </ul>
                )}
              </li>
            ))}
          </ol>
        )}
      </Section>
    </div>
  )
}
