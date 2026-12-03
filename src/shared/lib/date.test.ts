import { expect, test } from 'vitest'
import { relativeDay } from './date'

const now = new Date('2026-12-20T15:00:00Z')

test('names the day relative to today in the shop time zone', () => {
  expect(relativeDay('2026-12-20T13:00:00Z', now)).toBe('hoje')
  expect(relativeDay('2026-12-19T23:00:00Z', now)).toBe('ontem')
  expect(relativeDay('2026-12-20T02:00:00Z', now)).toBe('ontem')
  expect(relativeDay('2026-12-15T12:00:00Z', now)).toBe('há 5 dias')
})
