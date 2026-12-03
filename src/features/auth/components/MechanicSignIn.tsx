'use client'

import { Lock, UserRound } from 'lucide-react'
import { PasswordField } from '@/shared/ui/PasswordField'
import { TextField } from '@/shared/ui/TextField'
import { signInMechanic } from '../actions'
import { SignInForm } from './SignInForm'

const tall = 'h-16 lg:h-14'

export function MechanicSignIn() {
  return (
    <SignInForm action={signInMechanic} submitLabel="Entrar" pendingLabel="Entrando" footnote="Acesso exclusivo da oficina.">
      <TextField label="Usuário" name="user" icon={UserRound} autoComplete="username" autoCapitalize="none" spellCheck={false} enterKeyHint="next" placeholder="Seu usuário" className={tall} required />
      <PasswordField label="Senha" name="password" icon={Lock} autoComplete="current-password" enterKeyHint="done" placeholder="••••••••" className={tall} required />
    </SignInForm>
  )
}
