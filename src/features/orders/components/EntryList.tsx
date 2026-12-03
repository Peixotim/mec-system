import { Trash2 } from 'lucide-react'
import type { ServiceOrder } from '@/shared/data/model'
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog'
import { EmptyState } from '@/shared/ui/EmptyState'
import { panelClasses } from '@/shared/ui/panelClasses'
import { removeEntryAction } from '../actions'
import { PhotoPair } from './PhotoPair'

export function EntryList({ order }: { order: ServiceOrder }) {
  const editable = order.status !== 'finished'
  if (!order.entries.length) {
    return <EmptyState title="Nenhum serviço registrado" description="Registre o que foi feito e anexe fotos de antes e depois." />
  }

  return (
    <ul className="grid gap-3">
      {order.entries.map((entry) => (
        <li key={entry.id} className={`${panelClasses} grid gap-3 p-4`}>
          <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold">{entry.title}</h3>
              {entry.description && <p className="whitespace-pre-line text-muted">{entry.description}</p>}
            </div>
            {editable && (
              <ConfirmDialog
                trigger={<Trash2 size={18} aria-hidden />}
                triggerLabel={`Remover ${entry.title}`}
                triggerClassName="grid size-11 shrink-0 place-items-center rounded-md text-muted hover:bg-subtle hover:text-danger"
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
    </ul>
  )
}
