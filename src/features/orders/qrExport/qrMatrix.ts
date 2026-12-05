import QRCode from 'qrcode'

export const quietModules = 4
export const qrInk = '#1d1d1f'

// Survives the scratches and the faded ink of a sticker that stays on a car.
const errorCorrectionLevel = 'Q'

export function qrRuns(url: string) {
  const { modules } = QRCode.create(url, { errorCorrectionLevel })
  const { size } = modules
  const runs: { row: number; column: number; length: number }[] = []
  for (let row = 0; row < size; row++) {
    for (let column = 0; column < size; column++) {
      if (!modules.get(row, column)) continue
      const start = column
      while (column + 1 < size && modules.get(row, column + 1)) column++
      runs.push({ row, column: start, length: column - start + 1 })
    }
  }
  return { size, runs }
}

export function qrSvg(url: string, margin: number) {
  let svg = ''
  // The callback form runs synchronously, so the panel renders in a single pass.
  QRCode.toString(url, { type: 'svg', errorCorrectionLevel, margin, color: { dark: qrInk, light: '#fcfcfd' } }, (error, output) => {
    if (error) throw error
    svg = output
  })
  return svg
}
