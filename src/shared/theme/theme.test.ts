import { expect, test } from 'vitest'
import { resolveTheme } from './theme'

test('stored choice wins, otherwise follows the system', () => {
  expect(resolveTheme('light', true)).toBe('light')
  expect(resolveTheme(null, true)).toBe('dark')
  expect(resolveTheme('blue', false)).toBe('light')
})
