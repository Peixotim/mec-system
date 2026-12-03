import { expect, test } from 'vitest'
import { greeting } from './greeting'

test.each([
  [5, 'Bom dia'],
  [11, 'Bom dia'],
  [12, 'Boa tarde'],
  [17, 'Boa tarde'],
  [18, 'Boa noite'],
  [0, 'Boa noite'],
  [4, 'Boa noite'],
])('at %i h the greeting is %s', (hour, expected) => {
  expect(greeting(hour)).toBe(expected)
})
