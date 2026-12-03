import { createHash, timingSafeEqual } from 'node:crypto'
import { requiredEnv } from '@/shared/auth/env'

const digest = (value: string) => createHash('sha256').update(value).digest()
const same = (a: string, b: string) => timingSafeEqual(digest(a), digest(b))

export function isMechanic(user: string, password: string): boolean {
  const userMatches = same(user, requiredEnv('MECHANIC_USER'))
  const passwordMatches = same(password, requiredEnv('MECHANIC_PASSWORD'))
  return userMatches && passwordMatches
}
