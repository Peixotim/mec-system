'use client'

import { FloatingField } from '@/shared/ui/FloatingField'
import { PasswordField } from '@/shared/ui/PasswordField'
import { signInMechanic } from '../actions'
import { SignInForm } from './SignInForm'

export function MechanicSignIn() {
  return (
    <SignInForm action={signInMechanic} submitLabel="Entrar" pendingLabel="Entrando" footnote="Acesso exclusivo da oficina.">
      <FloatingField label="Usuário" name="user" autoComplete="username" autoCapitalize="none" spellCheck={false} enterKeyHint="next" required />
      <PasswordField label="Senha" name="password" autoComplete="current-password" enterKeyHint="done" required />
    </SignInForm>
  )
}
