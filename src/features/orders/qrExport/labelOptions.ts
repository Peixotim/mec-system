export const labelSizes = [
  { id: '4x4', label: '4×4', widthMm: 40, heightMm: 40 },
  { id: '5x5', label: '5×5', widthMm: 50, heightMm: 50 },
  { id: '5x7', label: '5×7 óleo', widthMm: 50, heightMm: 70 },
  { id: '6x6', label: '6×6', widthMm: 60, heightMm: 60 },
  { id: '55x45', label: '5,5×4,5', widthMm: 55, heightMm: 45 },
  { id: '7x6', label: '7×6', widthMm: 70, heightMm: 60 },
  { id: '10x10', label: '10×10', widthMm: 100, heightMm: 100 },
] as const

export type Paper = 'label' | 'sheet'

// Kept as typed, so that a wrong value can be shown back and explained.
export type LabelChoice = { size: string; customWidth: string; customHeight: string; paper: Paper; copies: string }

export type LabelJob = { widthMm: number; heightMm: number; paper: Paper; copies: number }

export type Box = { x: number; y: number; width: number; height: number }

type Refusal = { field: 'customWidth' | 'customHeight' | 'copies'; error: string }

export const defaultChoice: LabelChoice = { size: '5x7', customWidth: '', customHeight: '', paper: 'label', copies: '1' }

const a4 = { width: 210, height: 297, margin: 5 }

const knownSize = (size: string) => size === 'custom' || labelSizes.some(({ id }) => id === size)

export function readChoice(stored: string | null): LabelChoice {
  try {
    const value: Partial<Record<keyof LabelChoice, unknown>> = Object(JSON.parse(stored ?? 'null'))
    const { size, customWidth, customHeight, paper, copies } = value
    if (typeof size !== 'string' || !knownSize(size) || (paper !== 'label' && paper !== 'sheet')) return defaultChoice
    if (typeof customWidth !== 'string' || typeof customHeight !== 'string' || typeof copies !== 'string') return defaultChoice
    return { size, customWidth, customHeight, paper, copies }
  } catch {
    return defaultChoice
  }
}

const toNumber = (text: string) => (text.trim() ? Number(text.trim().replace(',', '.')) : Number.NaN)

const fits = (side: number) => side >= 30 && side <= 200

export function toLabelJob(choice: LabelChoice): { job: LabelJob } | Refusal {
  const preset = labelSizes.find(({ id }) => id === choice.size)
  const widthMm = preset?.widthMm ?? toNumber(choice.customWidth)
  const heightMm = preset?.heightMm ?? toNumber(choice.customHeight)
  const copies = toNumber(choice.copies)
  const sideError = 'Use de 30 a 200 mm.'
  if (!fits(widthMm)) return { field: 'customWidth', error: sideError }
  if (!fits(heightMm)) return { field: 'customHeight', error: sideError }
  if (!Number.isInteger(copies) || copies < 1 || copies > 100) return { field: 'copies', error: 'Use de 1 a 100 cópias.' }
  return { job: { widthMm, heightMm, paper: choice.paper, copies } }
}

export function placeLabels({ widthMm: width, heightMm: height, paper, copies }: LabelJob): Box[][] {
  if (paper === 'label') return Array.from({ length: copies }, () => [{ x: 0, y: 0, width, height }])
  const columns = Math.floor((a4.width - 2 * a4.margin) / width)
  const perPage = columns * Math.floor((a4.height - 2 * a4.margin) / height)
  return Array.from({ length: Math.ceil(copies / perPage) }, (_, page) =>
    Array.from({ length: Math.min(perPage, copies - page * perPage) }, (_, index) => ({
      x: a4.margin + (index % columns) * width,
      y: a4.margin + Math.floor(index / columns) * height,
      width,
      height,
    })),
  )
}
