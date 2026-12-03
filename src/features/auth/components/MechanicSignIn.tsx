'use client'

import { ActionForm } from '@/shared/ui/ActionForm'
import { TextField } from '@/shared/ui/TextField'
import { signInMechanic } from '../actions'

export function MechanicSignIn() {
  return (
    <ActionForm action={signInMechanic} submitLabel="Entrar" pendingLabel="Entrando…">
      <TextField label="Usuário" name="user" autoComplete="username" autoCapitalize="none" spellCheck={false} required />
      <TextField label="Senha" name="password" type="password" autoComplete="current-password" enterKeyHint="done" required />
    </ActionForm>
  )
}
