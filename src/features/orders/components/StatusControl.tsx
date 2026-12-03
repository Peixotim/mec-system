'use client'

import { ArrowRight, CheckCircle2, RotateCcw } from 'lucide-react'
import { useState, useTransition } from 'react'
import type { OrderStatus } from '@/shared/data/model'
import { toneChips } from '@/shared/ui/Badge'
import { buttonClasses } from '@/shared/ui/buttonClasses'
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog'
import { orderStatuses } from '@/shared/ui/orderStatus'
import { SelectMenu } from '@/shared/ui/SelectMenu'
import { StageMeter } from '@/shared/ui/StageMeter'
import { setStatusAction } from '../actions'

const workingStatuses: OrderStatus[] = ['open', 'awaitingApproval', 'inProgress']
const options = workingStatuses.map((status) => {
  const { label, icon, tone } = orderStatuses[status]
  return { value: status, label, icon, chip: toneChips[tone] }
})

const advances: Partial<Record<OrderStatus, { to: OrderStatus; label: string }>> = {
  open: { to: 'awaitingApproval', label: 'Enviar para aprovação' },
  awaitingApproval: { to: 'inProgress', label: 'Aprovado, iniciar serviço' },
}

export function StatusControl({ orderId, status, editable }: { orderId: string; status: OrderStatus; editable: boolean }) {
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
  const advance = advances[status]

  const move = (next: OrderStatus) => startTransition(async () => setError((await setStatusAction(orderId, status, next)).error))

  const finish = (variant: 'primary' | 'secondary') => (
    <ConfirmDialog
      trigger={
        <>
          <CheckCircle2 size={18} aria-hidden />
          Finalizar ordem
        </>
      }
      triggerClassName={buttonClasses(variant, variant === 'primary' ? 'lg' : 'md')}
      title="Finalizar ordem?"
      message="O veículo passa a constar como pronto e o QR code do cliente é liberado."
      confirmLabel="Finalizar"
      tone="primary"
      action={setStatusAction.bind(null, orderId, status, 'finished')}
    />
  )

  return (
    <section aria-labelledby="progressTitle" className="grid gap-5 rounded-xl bg-surface p-5 shadow-card">
      <h2 id="progressTitle" className="kicker">
        Andamento
      </h2>
      <StageMeter status={status} labeled />
      {!editable ? null : status === 'finished' ? (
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
        <div className="grid gap-4">
          {advance ? (
            <button type="button" disabled={pending} onClick={() => move(advance.to)} className={`${buttonClasses('primary', 'lg')} group`}>
              <span key={status} className="inline-flex animate-swap items-center gap-2">
                {advance.label}
                <ArrowRight size={18} strokeWidth={2.5} aria-hidden className="transition-transform group-hover:translate-x-0.5" />
              </span>
            </button>
          ) : (
            finish('primary')
          )}
          <SelectMenu label="Situação" value={status} options={options} disabled={pending} onChange={move} />
          {advance && finish('secondary')}
          <p role="alert" className="text-sm font-medium text-danger empty:hidden">
            {error}
          </p>
        </div>
      )}
    </section>
  )
}
