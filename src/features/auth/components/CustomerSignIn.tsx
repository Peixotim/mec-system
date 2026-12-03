'use client'

import { ActionForm } from '@/shared/ui/ActionForm'
import { TextField } from '@/shared/ui/TextField'
import { signInCustomer } from '../actions'

export function CustomerSignIn() {
  return (
    <ActionForm action={signInCustomer} submitLabel="Ver meus serviços" pendingLabel="Conferindo…">
      <TextField label="Placa do carro" name="plate" autoCapitalize="characters" autoComplete="off" spellCheck={false} placeholder="ABC1D23" className="uppercase tabular-nums" required />
      <TextField label="Celular com DDD" name="phone" type="tel" autoComplete="tel" enterKeyHint="done" placeholder="(31) 98888-7777" hint="O mesmo que você informou na oficina." required />
    </ActionForm>
  )
}
