import { expect, test } from 'vitest'
import type { Inspection } from './inspectionModel'
import { deliveryDifferences, inspectionReport, inspectionStage, progressOf } from './inspections'

const items = { spareTire: 'present', jack: 'present', wheelWrench: 'missing' } as Inspection['items']

const inspection: Inspection = {
  fuelLevel: 'half',
  items,
  warningLights: [],
  belongings: '',
  notes: '',
  revision: 3,
  acceptance: null,
  damages: [{ id: 'd1', stage: 'delivery', part: 'hood', kind: 'scratch', note: '' }],
  photos: [
    { id: 'p1', stage: 'delivery', view: 'damage', damageId: 'd1', url: '/api/p1' },
    { id: 'p2', stage: 'intake', view: 'front', damageId: null, url: '/api/p2' },
  ],
  delivery: { fuelLevel: 'quarter', items: { ...items, jack: 'missing' }, mileageKm: 100, notes: '', deliveredAt: null },
}

test.each([
  [null, false, 'pending'],
  [null, true, 'pending'],
  [{ accepted: false, delivered: false }, false, 'waiting'],
  [{ accepted: true, delivered: false }, false, 'accepted'],
  [{ accepted: true, delivered: false }, true, 'delivery'],
  [{ accepted: false, delivered: true }, true, 'delivered'],
] as const)('progress %j with the order finished: %s is %s', (progress, finished, stage) => {
  expect(inspectionStage(progress, finished)).toBe(stage)
})

test('a delivery checklist without a signature is not a delivery yet', () => {
  expect(progressOf(inspection)).toEqual({ accepted: false, delivered: false })
  expect(progressOf(null)).toBeNull()
})

test('the report puts each photo next to what it shows', () => {
  const report = inspectionReport(inspection)
  expect(report.damages[0].photos).toEqual(['/api/p1'])
  expect(report.photos).toEqual([{ stage: 'intake', view: 'front', url: '/api/p2' }])
})

test('only what changed since the arrival is reported', () => {
  const differences = deliveryDifferences(inspection)
  expect(differences.missingItems).toEqual(['jack'])
  expect(differences.lessFuel).toBe(true)
  expect(differences.newDamages).toHaveLength(1)
})
