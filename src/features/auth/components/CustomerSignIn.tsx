'use client'

import { CarFront, Smartphone } from 'lucide-react'
import { TextField } from '@/shared/ui/TextField'
import { signInCustomer } from '../customerSignIn'
import { SignInForm } from './SignInForm'

const tall = 'h-16 lg:h-14'

export function CustomerSignIn() {
  return (
    <SignInForm action={signInCustomer} submitLabel="Ver meus serviços" pendingLabel="Conferindo" footnote="Não encontrou? Fale com a oficina.">
      <TextField label="Placa do carro" name="plate" icon={CarFront} autoCapitalize="characters" autoComplete="off" spellCheck={false} enterKeyHint="next" placeholder="ABC1D23" className={`${tall} uppercase tabular-nums`} required />
      <TextField label="Celular com DDD" name="phone" icon={Smartphone} type="tel" autoComplete="tel" enterKeyHint="done" placeholder="(31) 98888-7777" className={tall} required />
    </SignInForm>
  )
}
