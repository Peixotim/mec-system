import { Trash2, Wrench } from 'lucide-react'
import type { ServiceOrder } from '@/shared/data/model'
import { formatDate } from '@/shared/lib/date'
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog'
import { EmptyState } from '@/shared/ui/EmptyState'
import { removeEntryAction } from '../actions'
import { PhotoPair } from './PhotoPair'

export function EntryList({ order }: { order: ServiceOrder }) {
  const editable = order.status !== 'finished'
  if (!order.entries.length) {
    return <EmptyState icon={Wrench} title="Nenhum serviço registrado" description="Registre o que foi feito e anexe fotos de antes e depois." />
  }

  return (
    <ol className="grid gap-4">
      {order.entries.map((entry, index) => (
        <li key={entry.id} className="grid gap-4 rounded-xl bg-surface p-5 shadow-card">
          <div className="flex items-start gap-3">
            <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-fg font-label text-sm font-bold text-page tabular-nums">
              {index + 1}
            </span>
            <div className="grid min-w-0 flex-1 gap-1 pt-1">
              <h3 className="font-display text-lg leading-tight font-extrabold tracking-[-0.02em]">{entry.title}</h3>
              <p className="text-sm text-muted tabular-nums">{formatDate(entry.createdAt)}</p>
              {entry.description && <p className="mt-1 whitespace-pre-line">{entry.description}</p>}
            </div>
            {editable && (
              <ConfirmDialog
                trigger={<Trash2 size={18} aria-hidden />}
                triggerLabel={`Remover ${entry.title}`}
                triggerClassName="press -mt-1 -mr-2 grid size-11 shrink-0 place-items-center rounded-md text-muted hover:bg-soft hover:text-onsoft"
                title="Remover serviço?"
                message={`"${entry.title}" e suas fotos saem desta ordem.`}
                confirmLabel="Remover"
                action={removeEntryAction.bind(null, order.id, entry.id)}
              />
            )}
          </div>
          <PhotoPair orderId={order.id} entry={entry} editable={editable} />
        </li>
      ))}
    </ol>
  )
}
