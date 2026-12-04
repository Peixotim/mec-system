import { expect, test } from 'vitest'
import { formatMoney } from './money'

test('formats cents in reais', () => {
  expect(formatMoney(123456).replace(/\s/g, ' ')).toBe('R$ 1.234,56')
})
