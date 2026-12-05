import { expect, test } from 'vitest'
import { defaultChoice, placeLabels, readChoice, toLabelJob } from './labelOptions'

const custom = (customWidth: string, customHeight: string) => ({ ...defaultChoice, size: 'custom', customWidth, customHeight })

test('the oil change label comes selected', () => {
  expect(toLabelJob(defaultChoice)).toEqual({ job: { widthMm: 50, heightMm: 70, paper: 'label', copies: 1 } })
})

test('a custom size accepts a decimal comma', () => {
  expect(toLabelJob(custom('45,5', '60'))).toEqual({ job: { widthMm: 45.5, heightMm: 60, paper: 'label', copies: 1 } })
})

test.each([
  [custom('', '60'), 'customWidth', 'Use de 30 a 200 mm.'],
  [custom('5,5', '60'), 'customWidth', 'Use de 30 a 200 mm.'],
  [custom('60', '500'), 'customHeight', 'Use de 30 a 200 mm.'],
  [custom('60', 'abc'), 'customHeight', 'Use de 30 a 200 mm.'],
  [{ ...defaultChoice, copies: '0' }, 'copies', 'Use de 1 a 100 cópias.'],
  [{ ...defaultChoice, copies: '1,5' }, 'copies', 'Use de 1 a 100 cópias.'],
  [{ ...defaultChoice, copies: '101' }, 'copies', 'Use de 1 a 100 cópias.'],
])('an impossible choice is refused', (choice, field, error) => {
  expect(toLabelJob(choice)).toEqual({ field, error })
})

test.each([null, '', 'not json', '[]', 'null', '{"size":"9x9"}', JSON.stringify({ ...defaultChoice, paper: 'roll' }), JSON.stringify({ ...defaultChoice, size: '9x9' })])(
  'a stored %s falls back to the default',
  (stored) => {
    expect(readChoice(stored)).toEqual(defaultChoice)
  },
)

test('a stored choice comes back', () => {
  const choice = { ...defaultChoice, size: '10x10', paper: 'sheet' as const, copies: '4' }
  expect(readChoice(JSON.stringify(choice))).toEqual(choice)
})

test('loose labels take one page each, the size of the label', () => {
  const box = { x: 0, y: 0, width: 50, height: 70 }
  expect(placeLabels({ widthMm: 50, heightMm: 70, paper: 'label', copies: 3 })).toEqual([[box], [box], [box]])
})

test('on A4 the copies fill a grid inside a 5 mm margin and spill to new sheets', () => {
  const pages = placeLabels({ widthMm: 50, heightMm: 70, paper: 'sheet', copies: 17 })
  expect(pages.map((page) => page.length)).toEqual([16, 1])
  expect(pages[0][0]).toEqual({ x: 5, y: 5, width: 50, height: 70 })
  expect(pages[0][5]).toEqual({ x: 55, y: 75, width: 50, height: 70 })
})

test('the largest custom size still fits one A4', () => {
  expect(placeLabels({ widthMm: 200, heightMm: 200, paper: 'sheet', copies: 2 })).toHaveLength(2)
})
