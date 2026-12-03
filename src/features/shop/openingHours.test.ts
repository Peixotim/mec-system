import { expect, test } from 'vitest'
import { openState } from './openingHours'

// Local time of the shop is UTC-3.
const at = (local: string) => openState(new Date(`${local}-03:00`))

test.each([
  ['2026-12-03T10:00', true, 'Aberto agora · fecha às 18h'],
  ['2026-12-03T07:59', false, 'Fechado agora · abre hoje às 8h'],
  ['2026-12-03T18:00', false, 'Fechado agora · abre amanhã às 8h'],
  ['2026-12-04T19:00', false, 'Fechado agora · abre segunda às 8h'],
  ['2026-12-05T10:00', false, 'Fechado agora · abre segunda às 8h'],
  ['2026-12-06T10:00', false, 'Fechado agora · abre amanhã às 8h'],
])('at %s the shop reports it', (local, open, label) => {
  expect(at(local)).toMatchObject({ open, label })
})

test('the weekday follows the shop time zone, not the visitor one', () => {
  expect(openState(new Date('2026-12-04T01:00:00Z')).weekday).toBe(4)
})
