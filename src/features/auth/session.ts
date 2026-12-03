import { createHmac, timingSafeEqual } from 'node:crypto'

export type Session = { role: 'mechanic' } | { role: 'customer'; customerId: string }

const signature = (payload: string, secret: string) => createHmac('sha256', secret).update(payload).digest('base64url')

export function signSession(session: Session, secret: string, expiresAt: number): string {
  const payload = Buffer.from(JSON.stringify({ ...session, expiresAt })).toString('base64url')
  return `${payload}.${signature(payload, secret)}`
}

export function verifySession(token: string, secret: string, now: number): Session | null {
  const [payload, received, ...rest] = token.split('.')
  if (!payload || !received || rest.length > 0) return null
  const expected = Buffer.from(signature(payload, secret))
  const actual = Buffer.from(received)
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null
  const { expiresAt, ...session } = JSON.parse(Buffer.from(payload, 'base64url').toString()) as Session & {
    expiresAt: number
  }
  return expiresAt > now ? session : null
}
