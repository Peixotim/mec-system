'use client'

import { RotateCcw, Trash2 } from 'lucide-react'
import { useState, useTransition } from 'react'
import type { TrashedOrder } from '@/shared/data/model'
import { formatDate } from '@/shared/lib/date'
import { formatMoney } from '@/shared/lib/money'
import { formatOrderNumber } from '@/shared/lib/orderNumber'
import { buttonClasses } from '@/shared/ui/buttonClasses'
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog'
import { PlateTag } from '@/shared/ui/PlateTag'
import { StatusBadge } from '@/shared/ui/StatusBadge'
import { purgeOrderAction, restoreOrderAction } from '../actions'

export function TrashedOrderRow({ order }: { order: TrashedOrder }) {
  const { id, number, status, vehicle, owner, totalCents, deletedAt } = order
  const [error, setError] = useState<string | null>(null)
  const [restoring, startTransition] = useTransition()

  const restore = () => startTransition(async () => setError((await restoreOrderAction(id)).error))

  return (
    <li className="grid gap-4 rounded-xl bg-surface p-4 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div className="grid min-w-0 gap-2">
          <p className="kicker">
            OS {formatOrderNumber(number)} · removida em {formatDate(deletedAt)}
          </p>
          <p className="font-display text-lg font-bold tracking-[-0.02em]">
            {vehicle.brand} {vehicle.model} {vehicle.year}
          </p>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
            <PlateTag plate={vehicle.plate} />
            <span>{owner.name}</span>
            <StatusBadge status={status} />
          </p>
        </div>
        <p className="font-display text-lg font-bold tabular-nums">{formatMoney(totalCents)}</p>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" aria-label={`Restaurar a OS ${formatOrderNumber(number)}`} disabled={restoring} className={buttonClasses('secondary')} onClick={restore}>
          <RotateCcw size={18} aria-hidden />
          Restaurar
        </button>
        <ConfirmDialog
          trigger={
            <>
              <Trash2 size={18} aria-hidden />
              Apagar de vez
            </>
          }
          triggerLabel={`Apagar de vez a OS ${formatOrderNumber(number)}`}
          triggerClassName={buttonClasses('danger')}
          title={`Apagar de vez a OS ${formatOrderNumber(number)}?`}
          message={`Apaga a OS ${formatOrderNumber(number)} (${vehicle.plate}), as fotos e as assinaturas. Não tem volta.`}
          confirmLabel="Apagar"
          action={purgeOrderAction.bind(null, id)}
        />
      </div>
      <p role="alert" className="text-sm font-medium text-danger empty:hidden">
        {error}
      </p>
    </li>
  )
}
