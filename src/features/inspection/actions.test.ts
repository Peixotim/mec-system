import { expect, test } from 'vitest'
import { startCustomerSession } from '@/shared/auth/customerSession'
import { checklistItems } from '@/shared/data/inspectionModel'
import { createOrder, getOrder } from '@/shared/data/orders'
import { readDatabase } from '@/shared/data/store'
import { initialActionState } from '@/shared/lib/actionState'
import { signInAs, withSampleData } from '@/test/sampleData'
import { confirmInspectionAction, saveChecklistAction, signIntakeAction } from './actions'

withSampleData()

function checklist(skip?: string) {
  const form = new FormData()
  form.set('fuelLevel', 'half')
  form.set('mileageKm', '10')
  for (const { value } of checklistItems) if (value !== skip) form.set(`item.${value}`, 'present')
  return form
}

function signer(revision: number, signature = '') {
  const form = new FormData()
  form.set('name', 'Marina')
  form.set('revision', String(revision))
  form.set('signature', signature)
  return form
}

async function openOrder() {
  const vehicle = readDatabase().vehicles[0]
  const { id } = await createOrder({ vehicleId: vehicle.id, complaint: 'Revisão', mileageKm: 10 })
  return { id, customerId: vehicle.customerId }
}

const save = (id: string, form = checklist()) => saveChecklistAction(id, initialActionState, form)

test('every item must be answered', async () => {
  const { id } = await openOrder()
  expect((await save(id, checklist('jack'))).error).toBe('Responda todos os itens.')
  expect((await save(id)).error).toBeNull()
})

test('finance cannot record an inspection', async () => {
  const { id } = await openOrder()
  signInAs('finance')
  expect((await save(id)).error).toBe('Seu acesso não permite esta ação.')
})

test('the counter signature needs a drawing', async () => {
  const { id } = await openOrder()
  await save(id)
  expect((await signIntakeAction(id, initialActionState, signer(1))).error).toBe('Assine no quadro antes de enviar.')
  const png = `data:image/png;base64,${btoa('\x89PNG\r\n\x1a\n')}`
  expect((await signIntakeAction(id, initialActionState, signer(1, png))).error).toBeNull()
  expect(getOrder(readDatabase(), id)!.inspection!.acceptance?.by).toBe('signature')
})

test('only the owner of the car confirms from the customer area', async () => {
  const { id, customerId } = await openOrder()
  await save(id)
  const confirm = () => confirmInspectionAction({ orderId: id }, initialActionState, signer(1))
  startCustomerSession('someone-else')
  expect((await confirm()).error).toBe('Vistoria não encontrada.')
  startCustomerSession(customerId)
  expect((await confirm()).error).toBeNull()
})
