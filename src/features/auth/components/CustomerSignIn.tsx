'use client'

import { FloatingField } from '@/shared/ui/FloatingField'
import { signInCustomer } from '../actions'
import { SignInForm } from './SignInForm'

export function CustomerSignIn() {
  return (
    <SignInForm action={signInCustomer} submitLabel="Ver meus serviços" pendingLabel="Conferindo" footnote="Não encontrou? Fale com a oficina.">
      <FloatingField label="Placa do carro" name="plate" autoCapitalize="characters" autoComplete="off" spellCheck={false} enterKeyHint="next" placeholder="ABC1D23" className="uppercase tabular-nums" required />
      <FloatingField label="Celular com DDD" name="phone" type="tel" autoComplete="tel" enterKeyHint="done" placeholder="(31) 98888-7777" required />
      <p className="px-1 pt-1 text-[15px] text-muted">Use a placa e o celular cadastrados na oficina.</p>
    </SignInForm>
  )
}
