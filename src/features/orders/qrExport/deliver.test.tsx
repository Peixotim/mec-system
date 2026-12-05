import { beforeEach, expect, test, vi } from 'vitest'
import { printFile } from './deliver'

const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
const viewer = (enabled: boolean) => Object.defineProperty(navigator, 'pdfViewerEnabled', { value: enabled, configurable: true })

beforeEach(() => {
  click.mockClear()
  URL.createObjectURL = vi.fn(() => 'blob:file')
  URL.revokeObjectURL = vi.fn()
})

const frameThat = (print: () => void) => {
  const frame = document.querySelector('iframe')!
  Object.defineProperty(frame, 'contentWindow', { value: { print } })
  frame.dispatchEvent(new Event('load'))
}

test('a phone gets the file, with its name, instead of a print window', () => {
  viewer(false)
  const downloaded = vi.fn()
  printFile(new Blob(), 'honda.pdf', downloaded)
  expect(downloaded).toHaveBeenCalled()
  expect(click.mock.contexts[0]).toHaveProperty('download', 'honda.pdf')
  expect(document.querySelector('iframe')).toBeNull()
})

test('a computer prints from a single frame, however many times', () => {
  viewer(true)
  const downloaded = vi.fn()
  printFile(new Blob(), 'honda.pdf', downloaded)
  printFile(new Blob(), 'honda.pdf', downloaded)
  expect(document.querySelectorAll('iframe')).toHaveLength(1)
  const print = vi.fn()
  frameThat(print)
  expect(print).toHaveBeenCalled()
  expect(downloaded).not.toHaveBeenCalled()
  expect(click).not.toHaveBeenCalled()
})

test('a viewer that refuses to print hands over the file instead', () => {
  viewer(true)
  const downloaded = vi.fn()
  printFile(new Blob(), 'honda.pdf', downloaded)
  frameThat(() => {
    throw new Error('refused')
  })
  expect(click.mock.contexts[0]).toHaveProperty('download', 'honda.pdf')
  expect(downloaded).toHaveBeenCalled()
})
