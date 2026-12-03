import { expect, test } from 'vitest'
import { createRateLimiter } from './rateLimit'

test('sixth attempt in the window is refused, next window allows', () => {
  let now = 0
  const allow = createRateLimiter(5, 1000, () => now)
  expect(Array.from({ length: 6 }, () => allow('a'))).toEqual([true, true, true, true, true, false])
  expect(allow('b')).toBe(true)
  now = 1001
  expect(allow('a')).toBe(true)
})
