import { beforeEach, expect, test, vi } from 'vitest'
import { printFile } from './deliver'

const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
const viewer = (enabled: boolean) => Object.defineProperty(navigator, 'pdfViewerEnabled', { value: enabled, configurable: true })

beforeEach(() => {
  click.mockClear()
  URL.createObjectURL = vi.fn(() => 'blob:file')
  URL.revokeObjectURL = vi.fn()
})

test('a phone gets the file, with its name, instead of a print window', () => {
  viewer(false)
  expect(printFile(new Blob(), 'honda.pdf')).toBe('downloaded')
  expect(click.mock.contexts[0]).toHaveProperty('download', 'honda.pdf')
  expect(document.querySelector('iframe')).toBeNull()
})

test('a computer prints from a single frame, however many times', () => {
  viewer(true)
  expect(printFile(new Blob(), 'honda.pdf')).toBe('printing')
  printFile(new Blob(), 'honda.pdf')
  expect(document.querySelectorAll('iframe')).toHaveLength(1)
  expect(click).not.toHaveBeenCalled()
})
