import { expect, test } from 'vitest'
import { formatMoney, parseMoney } from './money'

test.each([
  ['1.234,56', 123456],
  ['320', 32000],
  ['45.5', 4550],
  ['1.234', 123400],
  ['R$ 10,00', 1000],
  ['0', 0],
  ['abc', null],
  ['', null],
  ['-5', null],
  ['1,234,5', null],
])('parses %j', (input, cents) => {
  expect(parseMoney(input)).toBe(cents)
})

test('formats cents in reais', () => {
  expect(formatMoney(123456).replace(/\s/g, ' ')).toBe('R$ 1.234,56')
})
