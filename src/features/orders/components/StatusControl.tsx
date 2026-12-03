'use client'

import { CheckCircle2, RotateCcw } from 'lucide-react'
import { useState, useTransition } from 'react'
import type { OrderStatus } from '@/shared/data/model'
import { buttonClasses } from '@/shared/ui/buttonClasses'
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog'
import { Field } from '@/shared/ui/Field'
import { fieldClasses } from '@/shared/ui/fieldClasses'
import { orderStatuses } from '@/shared/ui/orderStatus'
import { setStatusAction } from '../actions'

const workingStatuses: OrderStatus[] = ['open', 'awaitingApproval', 'inProgress']

export function StatusControl({ orderId, status }: { orderId: string; status: OrderStatus }) {
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  if (status === 'finished') {
    return (
      <ConfirmDialog
        trigger={<><RotateCcw size={18} aria-hidden />Reabrir ordem</>}
        triggerClassName={buttonClasses('secondary')}
        title="Reabrir ordem?"
        message="Ela volta para Em execução e pode ser alterada."
        confirmLabel="Reabrir"
        tone="primary"
        action={setStatusAction.bind(null, orderId, status, 'inProgress')}
      />
    )
  }

  return (
    <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
      <Field label="Situação">
        {(field) => (
          <select
            {...field}
            className={fieldClasses}
            value={status}
            disabled={pending}
            onChange={(event) => {
              const next = event.target.value as OrderStatus
              startTransition(async () => setError((await setStatusAction(orderId, status, next)).error))
            }}
          >
            {workingStatuses.map((option) => (
              <option key={option} value={option}>
                {orderStatuses[option].label}
              </option>
            ))}
          </select>
        )}
      </Field>
      <ConfirmDialog
        trigger={<><CheckCircle2 size={18} aria-hidden />Finalizar ordem</>}
        triggerClassName={buttonClasses()}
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
  )
}
