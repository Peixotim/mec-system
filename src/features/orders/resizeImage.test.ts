import { expect, test } from 'vitest'
import { fitWithin } from './resizeImage'

test('large photos shrink keeping proportion, small ones are never enlarged', () => {
  expect(fitWithin(4000, 3000, 1600)).toEqual({ width: 1600, height: 1200 })
  expect(fitWithin(3000, 4000, 1600)).toEqual({ width: 1200, height: 1600 })
  expect(fitWithin(800, 600, 1600)).toEqual({ width: 800, height: 600 })
})
