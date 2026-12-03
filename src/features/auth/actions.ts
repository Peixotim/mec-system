'use server'

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import type { ActionState } from '@/shared/lib/actionState'
import { normalizePlate } from '@/shared/lib/plate'
import { endSession, startSession } from '@/shared/auth/guards'
import { createRateLimiter } from './rateLimit'
import type { Session } from '@/shared/auth/session'
import { isMechanic, matchCustomer } from './verify'

const allowAttempt = createRateLimiter(5, 15 * 60_000)
const tooMany = { error: 'Muitas tentativas. Aguarde 15 minutos.' }

const clientAddress = async () => (await headers()).get('x-forwarded-for') ?? 'local'
const field = (form: FormData, name: string) => String(form.get(name) ?? '')

export async function signInMechanic(_state: ActionState, form: FormData): Promise<ActionState> {
  const key = `mechanic:${await clientAddress()}`
  if (!allowAttempt(key)) return tooMany
  if (!isMechanic(field(form, 'user'), field(form, 'password'))) return { error: 'Usuário ou senha não conferem.' }
  await startSession({ role: 'mechanic' })
  redirect('/painel')
}

export async function signInCustomer(_state: ActionState, form: FormData): Promise<ActionState> {
  const plate = field(form, 'plate')
  const addressAllowed = allowAttempt(`customer:${await clientAddress()}`)
  const plateAllowed = allowAttempt(`plate:${normalizePlate(plate) ?? plate}`)
  if (!addressAllowed || !plateAllowed) return tooMany
  const customerId = await matchCustomer(plate, field(form, 'phone'))
  if (!customerId) return { error: 'Placa ou celular não conferem.' }
  await startSession({ role: 'customer', customerId })
  redirect('/cliente')
}

export async function signOut(role: Session['role']) {
  await endSession(role)
  redirect('/')
}
