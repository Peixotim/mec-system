import QRCode from 'qrcode'
import { expect, test } from 'vitest'
import { qrRuns } from './qrMatrix'
import { qrLabelsPdf } from './qrPdf'

const url = 'https://nippondrive.com.br/track/3f0c2a9e-5b1d-4c7a-9e2f-8d6b4a1c0e55'
const job = { widthMm: 50, heightMm: 70, paper: 'label' as const, copies: 2 }

test('the runs rebuild exactly the code of the address', () => {
  const { size, runs } = qrRuns(url)
  const expected = QRCode.create(url, { errorCorrectionLevel: 'Q' }).modules
  const dark = new Set(runs.flatMap(({ row, column, length }) => Array.from({ length }, (_, index) => `${row}:${column + index}`)))
  expect(size).toBe(expected.size)
  for (let row = 0; row < size; row++)
    for (let column = 0; column < size; column++) expect(dark.has(`${row}:${column}`)).toBe(Boolean(expected.get(row, column)))
})

test('each label is a page of its size with the code and not one word', () => {
  const doc = qrLabelsPdf(url, job)
  const raw = doc.output()
  expect(doc.getNumberOfPages()).toBe(2)
  expect(doc.internal.pageSize.getWidth()).toBeCloseTo(50)
  expect(doc.internal.pageSize.getHeight()).toBeCloseTo(70)
  expect(raw).not.toMatch(/\bTj\b|\bTJ\b/)
  expect(raw).not.toContain('nippondrive')
  expect(raw.match(/ re$/gm)).toHaveLength(qrRuns(url).runs.length * 2)
})

test('a wide label stays wide', () => {
  expect(qrLabelsPdf(url, { ...job, widthMm: 70, heightMm: 60 }).internal.pageSize.getWidth()).toBeCloseTo(70)
})

test('on A4 the copies share the sheet, with a cut line around each', () => {
  const doc = qrLabelsPdf(url, { ...job, paper: 'sheet' })
  expect(doc.getNumberOfPages()).toBe(1)
  expect(doc.internal.pageSize.getWidth()).toBeCloseTo(210)
  expect(doc.output().match(/ re$/gm)).toHaveLength((qrRuns(url).runs.length + 1) * 2)
})
