'use client'

import { CheckCircle2, RotateCcw } from 'lucide-react'
import { useState, useTransition } from 'react'
import type { OrderStatus } from '@/shared/data/model'
import { buttonClasses } from '@/shared/ui/buttonClasses'
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog'
import { orderStatuses } from '@/shared/ui/orderStatus'
import { SelectField } from '@/shared/ui/SelectField'
import { StageMeter } from '@/shared/ui/StageMeter'
import { setStatusAction } from '../actions'

const workingStatuses: OrderStatus[] = ['open', 'awaitingApproval', 'inProgress']
const options = workingStatuses.map((status) => ({ value: status, label: orderStatuses[status].label }))

export function StatusControl({ orderId, status }: { orderId: string; status: OrderStatus }) {
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  return (
    <section aria-labelledby="progressTitle" className="grid gap-5 rounded-xl bg-surface p-5 shadow-card">
      <h2 id="progressTitle" className="kicker">
        Andamento
      </h2>
      <StageMeter status={status} labeled />
      {status === 'finished' ? (
        <ConfirmDialog
          trigger={
            <>
              <RotateCcw size={18} aria-hidden />
              Reabrir ordem
            </>
          }
          triggerClassName={buttonClasses('secondary')}
          title="Reabrir ordem?"
          message="Ela volta para Em execução e pode ser alterada."
          confirmLabel="Reabrir"
          tone="primary"
          action={setStatusAction.bind(null, orderId, status, 'inProgress')}
        />
      ) : (
        <div className="grid gap-3">
          <SelectField
            label="Situação"
            name="status"
            options={options}
            value={status}
            disabled={pending}
            onChange={(event) => {
              const next = event.target.value as OrderStatus
              startTransition(async () => setError((await setStatusAction(orderId, status, next)).error))
            }}
          />
          <ConfirmDialog
            trigger={
              <>
                <CheckCircle2 size={18} aria-hidden />
                Finalizar ordem
              </>
            }
            triggerClassName={buttonClasses('primary', 'lg')}
            title="Finalizar ordem?"
            message="O veículo passa a constar como pronto e o QR code do cliente é liberado."
            confirmLabel="Finalizar"
            tone="primary"
            action={setStatusAction.bind(null, orderId, status, 'finished')}
          />
          <p role="alert" className="text-sm font-medium text-danger empty:hidden">
            {error}
          </p>
        </div>
      )}
    </section>
  )
}
