'use client'

import { ActionForm } from '@/shared/ui/ActionForm'
import { TextArea } from '@/shared/ui/TextArea'
import { TextField } from '@/shared/ui/TextField'
import { addEntryAction } from '../actions'

export function EntryForm({ orderId }: { orderId: string }) {
  return (
    <ActionForm action={addEntryAction.bind(null, orderId)} submitLabel="Registrar serviço" resetOnSuccess>
      <TextField label="Serviço feito" name="title" placeholder="Troca de pastilhas" autoComplete="off" required />
      <TextArea label="Detalhes" name="description" hint="O cliente vai ler este texto." />
    </ActionForm>
  )
}
