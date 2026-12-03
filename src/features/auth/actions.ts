'use server'

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import type { ActionState } from '@/shared/lib/actionState'
import { endSession, startSession } from '@/shared/auth/guards'
import { createRateLimiter } from './rateLimit'
import { isMechanic } from './verify'

const allowAttempt = createRateLimiter(5, 15 * 60_000)

const field = (form: FormData, name: string) => String(form.get(name) ?? '')

export async function signInMechanic(_state: ActionState, form: FormData): Promise<ActionState> {
  if (!allowAttempt(`mechanic:${(await headers()).get('x-forwarded-for') ?? 'local'}`)) return { error: 'Muitas tentativas. Aguarde 15 minutos.' }
  if (!isMechanic(field(form, 'user'), field(form, 'password'))) return { error: 'Usuário ou senha não conferem.' }
  await startSession()
  redirect('/painel')
}

export async function signOut() {
  await endSession()
  redirect('/')
}
