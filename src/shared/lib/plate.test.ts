import { expect, test } from 'vitest'
import { normalizePlate } from './plate'

test('plate formats are normalized', () => {
  expect(normalizePlate(' abc-1d23 ')).toBe('ABC1D23')
  expect(normalizePlate('ABC1234')).toBe('ABC1234')
  expect(normalizePlate('AB12345')).toBeNull()
})
