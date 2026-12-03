'use client'

import { AtSign, Lock, UserRound } from 'lucide-react'
import { roleInfo, roles } from '@/shared/auth/permissions'
import type { Staff } from '@/shared/data/model'
import { ActionForm } from '@/shared/ui/ActionForm'
import { ChoiceField } from '@/shared/ui/ChoiceField'
import { PasswordField } from '@/shared/ui/PasswordField'
import { TextField } from '@/shared/ui/TextField'
import { saveStaffAction } from '../actions'
import { roleIcons } from '../roleIcons'

const roleOptions = roles.map((role) => ({ value: role, ...roleInfo[role], icon: roleIcons[role] }))

export function StaffForm({ member }: { member?: Staff }) {
  return (
    <ActionForm action={saveStaffAction.bind(null, member?.id ?? null)} submitLabel={member ? 'Salvar alterações' : 'Criar acesso'}>
      <TextField label="Nome" name="name" icon={UserRound} autoComplete="off" autoCapitalize="words" defaultValue={member?.name} required />
      <TextField label="Usuário" name="username" icon={AtSign} autoComplete="off" autoCapitalize="none" spellCheck={false} placeholder="joao" defaultValue={member?.username} required />
      <ChoiceField label="Papel" name="role" options={roleOptions} defaultValue={member?.role ?? 'mechanic'} />
      <PasswordField
        label={member ? 'Nova senha' : 'Senha'}
        name="password"
        icon={Lock}
        autoComplete="new-password"
        hint={member ? 'Deixe vazio para manter a atual.' : '6 caracteres ou mais.'}
        required={!member}
      />
    </ActionForm>
  )
}
