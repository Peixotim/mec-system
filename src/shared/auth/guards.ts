import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { requiredEnv } from './env'
import { signSession, verifySession } from './session'

const cookieName = 'mechanicSession'
const maxAge = 7 * 86_400

export async function startSession() {
  const token = signSession({ role: 'mechanic' }, requiredEnv('SESSION_SECRET'), Date.now() + maxAge * 1000)
  const secure = (await headers()).get('x-forwarded-proto') === 'https'
  ;(await cookies()).set(cookieName, token, { httpOnly: true, sameSite: 'lax', secure, maxAge, path: '/' })
}

export async function endSession() {
  ;(await cookies()).delete(cookieName)
}

export async function requireMechanic(): Promise<void> {
  const token = (await cookies()).get(cookieName)?.value
  if (!token || !verifySession(token, requiredEnv('SESSION_SECRET'), Date.now())) redirect('/entrar')
}
