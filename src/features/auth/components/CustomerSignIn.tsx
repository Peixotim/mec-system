'use client'

import { Smartphone } from 'lucide-react'
import { TextField } from '@/shared/ui/TextField'
import { signInCustomer } from '../customerSignIn'
import { CodeInput } from './CodeInput'
import { SignInForm } from './SignInForm'

export function CustomerSignIn() {
  return (
    <SignInForm action={signInCustomer} submitLabel="Ver meus serviços" pendingLabel="Conferindo" footnote="Não sabe o código? Peça na oficina.">
      {(refusals) => (
        <>
          <TextField label="Celular com DDD" name="phone" icon={Smartphone} type="tel" autoComplete="tel" enterKeyHint="next" placeholder="(31) 98888-7777" className="h-16 lg:h-14" required />
          <CodeInput label="Código de acesso" name="accessCode" refusals={refusals} />
        </>
      )}
    </SignInForm>
  )
}
