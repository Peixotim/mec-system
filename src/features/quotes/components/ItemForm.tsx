'use client'

import { ActionForm } from '@/shared/ui/ActionForm'
import { ChoiceField } from '@/shared/ui/ChoiceField'
import { TextField } from '@/shared/ui/TextField'
import { addItemAction } from '../actions'
import { itemKinds } from '../itemKinds'

const kindOptions = Object.entries(itemKinds).map(([value, label]) => ({ value, label }))

export function ItemForm({ orderId }: { orderId: string }) {
  return (
    <ActionForm action={addItemAction.bind(null, orderId)} submitLabel="Adicionar item">
      <TextField label="Descrição" name="description" autoComplete="off" placeholder="Jogo de pastilhas" required />
      <ChoiceField label="Tipo" name="kind" options={kindOptions} />
      <TextField label="Quantidade" name="quantity" inputMode="numeric" autoComplete="off" defaultValue="1" required />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Preço unitário (R$)" name="unitPrice" inputMode="decimal" autoComplete="off" placeholder="220,00" required />
        <TextField label="Seu custo unitário (R$)" name="unitCost" inputMode="decimal" autoComplete="off" hint="Só você vê." />
      </div>
    </ActionForm>
  )
}
