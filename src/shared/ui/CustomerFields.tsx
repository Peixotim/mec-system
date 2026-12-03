'use client'

import { Dices, KeyRound, Smartphone, UserRound } from 'lucide-react'
import { useState } from 'react'
import type { Customer } from '@/shared/data/model'
import { accessCodeLength, generateAccessCode } from '@/shared/lib/accessCode'
import { formatPhone } from '@/shared/lib/phone'
import { TextField } from './TextField'

export function CustomerFields({ defaults }: { defaults?: Customer }) {
  const [accessCode, setAccessCode] = useState(defaults?.accessCode ?? '')

  return (
    <>
      <TextField label="Nome do cliente" name="name" icon={UserRound} autoComplete="off" autoCapitalize="words" defaultValue={defaults?.name} required />
      <TextField label="Celular com DDD" name="phone" icon={Smartphone} type="tel" autoComplete="off" placeholder="(31) 98888-7777" defaultValue={defaults && formatPhone(defaults.phone)} required />
      <TextField
        label="Código de acesso"
        name="accessCode"
        icon={KeyRound}
        inputMode="numeric"
        autoComplete="off"
        maxLength={accessCodeLength}
        placeholder="Sorteado ao salvar"
        hint={`${accessCodeLength} números. O cliente entra com o celular e este código.`}
        className="tabular-nums"
        value={accessCode}
        onChange={(event) => setAccessCode(event.target.value.replace(/\D/g, ''))}
        trailing={
          <button type="button" aria-label="Sortear código" onClick={() => setAccessCode(generateAccessCode())} className="press grid size-11 place-items-center rounded-md text-muted hover:bg-subtle hover:text-fg">
            <Dices size={20} aria-hidden />
          </button>
        }
      />
    </>
  )
}
