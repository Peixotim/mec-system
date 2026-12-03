import { Smartphone, UserRound } from 'lucide-react'
import type { Customer } from '@/shared/data/model'
import { formatPhone } from '@/shared/lib/phone'
import { TextField } from './TextField'

export function CustomerFields({ defaults }: { defaults?: Customer }) {
  return (
    <>
      <TextField label="Nome do cliente" name="name" icon={UserRound} autoComplete="off" autoCapitalize="words" defaultValue={defaults?.name} required />
      <TextField label="Celular com DDD" name="phone" icon={Smartphone} type="tel" autoComplete="off" placeholder="(31) 98888-7777" defaultValue={defaults && formatPhone(defaults.phone)} required />
    </>
  )
}
