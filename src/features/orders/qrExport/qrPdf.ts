import { jsPDF } from 'jspdf'
import { placeLabels, type Box, type LabelJob } from './labelOptions'
import { qrInk, qrRuns, quietModules } from './qrMatrix'

export function drawQr(doc: jsPDF, url: string, box: Box) {
  const { size, runs } = qrRuns(url)
  const side = Math.min(box.width, box.height)
  const unit = side / (size + 2 * quietModules)
  const left = box.x + (box.width - side) / 2 + quietModules * unit
  const top = box.y + (box.height - side) / 2 + quietModules * unit
  doc.setFillColor(qrInk)
  // A hair taller than the row, so that no seam shows between rows.
  for (const { row, column, length } of runs) doc.rect(left + column * unit, top + row * unit, length * unit, unit + 0.01, 'F')
}

export function qrLabelsPdf(url: string, job: LabelJob) {
  const [width, height] = job.paper === 'label' ? [job.widthMm, job.heightMm] : [210, 297]
  // jsPDF swaps the sides of a page whose orientation disagrees with them.
  const orientation = width > height ? 'landscape' : 'portrait'
  const doc = new jsPDF({ unit: 'mm', format: [width, height], orientation })
  placeLabels(job).forEach((boxes, page) => {
    if (page) doc.addPage([width, height], orientation)
    for (const box of boxes) {
      if (job.paper === 'sheet') {
        doc.setDrawColor(180)
        doc.setLineWidth(0.1)
        doc.rect(box.x, box.y, box.width, box.height, 'S')
      }
      drawQr(doc, url, box)
    }
  })
  return doc
}
