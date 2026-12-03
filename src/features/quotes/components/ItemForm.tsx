'use client'

import { ActionForm } from '@/shared/ui/ActionForm'
import { SelectField } from '@/shared/ui/SelectField'
import { TextField } from '@/shared/ui/TextField'
import { addItemAction } from '../actions'
import { itemKinds } from '../itemKinds'

const kindOptions = Object.entries(itemKinds).map(([value, label]) => ({ value, label }))

export function ItemForm({ orderId }: { orderId: string }) {
  return (
    <ActionForm action={addItemAction.bind(null, orderId)} submitLabel="Adicionar item" resetOnSuccess>
      <TextField label="Descrição" name="description" autoComplete="off" placeholder="Jogo de pastilhas" required />
      <div className="grid grid-cols-[1fr_6rem] gap-4">
        <SelectField label="Tipo" name="kind" options={kindOptions} />
        <TextField label="Qtd." name="quantity" inputMode="numeric" autoComplete="off" defaultValue="1" required />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Preço unitário (R$)" name="unitPrice" inputMode="decimal" autoComplete="off" placeholder="220,00" required />
        <TextField label="Seu custo unitário (R$)" name="unitCost" inputMode="decimal" autoComplete="off" hint="Só você vê." />
      </div>
    </ActionForm>
  )
}
