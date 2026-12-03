import { expect, test } from 'vitest'
import { signSession, verifySession } from './session'

test('session round trip, tampering and expiry', () => {
  const token = signSession({ role: 'mechanic' }, 'secret', 2000)
  expect(verifySession(token, 'secret', 1000)).toEqual({ role: 'mechanic' })
  expect(verifySession(token, 'other', 1000)).toBeNull()
  expect(verifySession(`${token}x`, 'secret', 1000)).toBeNull()
  expect(verifySession(token, 'secret', 3000)).toBeNull()
  expect(verifySession('garbage', 'secret', 1000)).toBeNull()
})
