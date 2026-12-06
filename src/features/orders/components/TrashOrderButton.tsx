'use client'

import { Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { buttonClasses } from '@/shared/ui/buttonClasses'
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog'
import { trashOrderAction } from '../actions'

export function TrashOrderButton({ orderId }: { orderId: string }) {
  const router = useRouter()

  async function trash() {
    const result = await trashOrderAction(orderId)
    if (!result.error) router.push('/orders')
    return result
  }

  return (
    <ConfirmDialog
      trigger={
        <>
          <Trash2 size={18} aria-hidden />
          Remover ordem
        </>
      }
      triggerClassName={buttonClasses('secondary')}
      title="Remover ordem?"
      message="A ordem sai da lista e do faturamento. Dá para restaurar na lixeira."
      confirmLabel="Remover"
      action={trash}
    />
  )
}
