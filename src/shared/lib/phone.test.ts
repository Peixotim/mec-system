import { expect, test } from 'vitest'
import { formatPhone, normalizePhone } from './phone'

test('phone is reduced to area code and number', () => {
  expect(normalizePhone('+55 (31) 98888-7777')).toBe('31988887777')
  expect(normalizePhone('(31) 3333-4444')).toBe('3133334444')
  expect(normalizePhone('(55) 99999-1111')).toBe('55999991111')
  expect(normalizePhone('98888-7777')).toBeNull()
})

test('phone is formatted for reading', () => {
  expect(formatPhone('31988887777')).toBe('(31) 98888-7777')
  expect(formatPhone('3133334444')).toBe('(31) 3333-4444')
})
