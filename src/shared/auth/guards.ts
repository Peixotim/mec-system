import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { getCustomer } from '@/shared/data/customers'
import { requiredEnv } from './env'
import { signSession, verifySession, type Session } from './session'

const cookieNames = { mechanic: 'mechanicSession', customer: 'customerSession' } as const
const lifetimes = { mechanic: 7 * 86_400, customer: 86_400 } as const

async function readSession(role: Session['role']) {
  const token = (await cookies()).get(cookieNames[role])?.value
  if (!token) return null
  const session = verifySession(token, requiredEnv('SESSION_SECRET'), Date.now())
  return session?.role === role ? session : null
}

export async function startSession(session: Session) {
  const maxAge = lifetimes[session.role]
  const token = signSession(session, requiredEnv('SESSION_SECRET'), Date.now() + maxAge * 1000)
  const secure = (await headers()).get('x-forwarded-proto') === 'https'
  ;(await cookies()).set(cookieNames[session.role], token, { httpOnly: true, sameSite: 'lax', secure, maxAge, path: '/' })
}

export async function endSession(role: Session['role']) {
  ;(await cookies()).delete(cookieNames[role])
}

export async function requireMechanic(): Promise<void> {
  if (!(await readSession('mechanic'))) redirect('/entrar')
}

export async function requireCustomer(): Promise<string> {
  const session = await readSession('customer')
  if (session?.role !== 'customer' || !(await getCustomer(session.customerId))) redirect('/cliente/entrar')
  return session.customerId
}
