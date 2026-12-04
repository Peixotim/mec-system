import { expect, test } from 'vitest'
import { formatPhone } from './phone'

test('phone is formatted for reading', () => {
  expect(formatPhone('31988887777')).toBe('(31) 98888-7777')
  expect(formatPhone('3133334444')).toBe('(31) 3333-4444')
})
