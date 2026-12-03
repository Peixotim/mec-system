'use client'

import { ActionForm } from '@/shared/ui/ActionForm'
import { ChoiceField } from '@/shared/ui/ChoiceField'
import { TextField } from '@/shared/ui/TextField'
import { addItemAction } from '../actions'
import { itemKinds } from '../itemKinds'

const kindOptions = Object.entries(itemKinds).map(([value, label]) => ({ value, label }))

export function ItemForm({ orderId, showCost }: { orderId: string; showCost: boolean }) {
  return (
    <ActionForm action={addItemAction.bind(null, orderId)} submitLabel="Adicionar item">
      <TextField label="Descrição" name="description" autoComplete="off" placeholder="Jogo de pastilhas" required />
      <ChoiceField label="Tipo" name="kind" options={kindOptions} />
      <TextField label="Quantidade" name="quantity" inputMode="numeric" autoComplete="off" defaultValue="1" required />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Preço unitário (R$)" name="unitPrice" inputMode="decimal" autoComplete="off" placeholder="220,00" required />
        {showCost ? (
          <TextField label="Seu custo unitário (R$)" name="unitCost" inputMode="decimal" autoComplete="off" hint="Cliente e mecânico não veem." />
        ) : (
          <input type="hidden" name="unitCost" value="" />
        )}
      </div>
    </ActionForm>
  )
}
