import { expect, test } from 'vitest'
import { withSampleData } from '@/test/sampleData'
import { ownedClientOrder, toClientOrder } from './clientView'
import { checklistItems } from './inspectionModel'
import {
  acceptInspection,
  addDamage,
  addInspectionPhoto,
  deliveryDifferences,
  inspectionStage,
  removeDamage,
  saveChecklist,
  saveDelivery,
  signDelivery,
} from './inspections'
import type { ChecklistInput } from './inspectionSchemas'
import { createOrder, getOrder, setStatus } from './orders'
import { readDatabase } from './store'

withSampleData()

const items = Object.fromEntries(checklistItems.map((item) => [item.value, 'present'])) as ChecklistInput['items']
const checklist: ChecklistInput = { fuelLevel: 'half', mileageKm: 1000, items, warningLights: [], belongings: '', notes: '' }
const damage = { part: 'hood', kind: 'dent', note: '' } as const
const accept = { by: 'signature', name: 'Marina', signature: 'signature.png' } as const

async function openOrder() {
  const vehicle = readDatabase().vehicles[0]
  return createOrder({ vehicleId: vehicle.id, complaint: 'Revisão', mileageKm: 1000 })
}

const inspectionOf = (id: string) => getOrder(readDatabase(), id)!.inspection!

test('records the arrival and counts each change', async () => {
  const { id } = await openOrder()
  await expect(addDamage(id, damage)).rejects.toThrow('Preencha a vistoria primeiro.')
  await saveChecklist(id, checklist)
  await addDamage(id, damage)
  expect(inspectionOf(id).revision).toBe(2)
  expect(inspectionOf(id).damages[0].stage).toBe('intake')
})

test('removing a damage returns the files of its photos', async () => {
  const { id } = await openOrder()
  await saveChecklist(id, checklist)
  await addDamage(id, damage)
  const [{ id: damageId }] = inspectionOf(id).damages
  await addInspectionPhoto(id, { view: 'damage', damageId, fileName: 'a.jpg' })
  expect(await removeDamage(id, damageId)).toEqual(['a.jpg'])
  expect(inspectionOf(id).photos).toEqual([])
})

test('an accepted arrival no longer changes, and only the seen revision is accepted', async () => {
  const { id } = await openOrder()
  await saveChecklist(id, checklist)
  await saveChecklist(id, checklist)
  await expect(acceptInspection(id, { ...accept, revision: 1 })).rejects.toThrow('mudou')
  await acceptInspection(id, { ...accept, revision: 2 })
  await expect(saveChecklist(id, checklist)).rejects.toThrow('O cliente já aceitou')
  await expect(addDamage(id, damage)).rejects.toThrow('O cliente já aceitou')
})

test('checks the car out after the order is finished and shows what changed', async () => {
  const { id } = await openOrder()
  await saveChecklist(id, checklist)
  const handover = { fuelLevel: 'quarter', items: { ...items, jack: 'missing' }, mileageKm: 1010, notes: '' } as const
  await expect(saveDelivery(id, handover)).rejects.toThrow('Conclua a ordem')
  await setStatus(id, 'open', 'finished')
  await expect(saveDelivery(id, { ...handover, mileageKm: 1 })).rejects.toThrow('menor')
  await expect(signDelivery(id, { name: 'Marina', signature: 's.png' })).rejects.toThrow('Salve a conferência')
  await saveDelivery(id, handover)
  await addDamage(id, damage)
  const changed = deliveryDifferences(inspectionOf(id))
  expect(changed.missingItems).toEqual(['jack'])
  expect(changed.lessFuel).toBe(true)
  expect(changed.newDamages).toHaveLength(1)
  await signDelivery(id, { name: 'Marina', signature: 's.png' })
  await expect(addDamage(id, damage)).rejects.toThrow('já foi entregue')
})

test('the customer sees the inspection without names, ids or signatures', async () => {
  const { id } = await openOrder()
  await saveChecklist(id, checklist)
  await addDamage(id, damage)
  await acceptInspection(id, { ...accept, revision: 2 })
  const database = readDatabase()
  const order = getOrder(database, id)!
  const vehicle = database.vehicles.find((candidate) => candidate.id === order.vehicleId)!
  const view = toClientOrder(order, vehicle)
  expect(view.inspection?.damages).toHaveLength(1)
  expect(JSON.stringify(view.inspection)).not.toMatch(/Marina|signature\.png|"id"|damageId/)
  expect(ownedClientOrder(database, 'someone-else', id)).toBeNull()
})

test('tells where each inspection stands', () => {
  expect(inspectionStage(null, false)).toBe('pending')
  expect(inspectionStage({ acceptance: null, delivered: false }, false)).toBe('waiting')
  expect(inspectionStage({ acceptance: {}, delivered: false }, false)).toBe('accepted')
  expect(inspectionStage({ acceptance: {}, delivered: false }, true)).toBe('delivery')
  expect(inspectionStage({ acceptance: {}, delivered: true }, true)).toBe('delivered')
})

test('the arrival checklist records the mileage and asks to check out again', async () => {
  const { id } = await openOrder()
  await saveChecklist(id, { ...checklist, mileageKm: 1100 })
  expect(getOrder(readDatabase(), id)!.mileageKm).toBe(1100)
  await setStatus(id, 'open', 'finished')
  await saveDelivery(id, { fuelLevel: 'half', items, mileageKm: 1150, notes: '' })
  await setStatus(id, 'finished', 'open')
  await saveChecklist(id, { ...checklist, mileageKm: 1200 })
  expect(inspectionOf(id).delivery).toBeNull()
  expect(inspectionOf(id)).not.toHaveProperty('mileageKm')
})
