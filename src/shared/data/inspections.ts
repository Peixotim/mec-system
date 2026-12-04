import { DomainError } from './errors'
import { checklistItems, fuelLevels, type Inspection, type InspectionPhoto, type Stage } from './inspectionModel'
import type { ChecklistInput, DamageInput, DeliveryInput } from './inspectionSchemas'
import type { ServiceOrder } from './model'
import { updateDatabase } from './store'

const mostDamages = 60
const mostPhotos = 40

function refuseAccepted(inspection: Inspection) {
  if (inspection.acceptance) throw new DomainError('O cliente já aceitou a vistoria. Ela não muda mais.')
}

function refuseDelivered(inspection: Inspection) {
  if (inspection.handover) throw new DomainError('O carro já foi entregue. A vistoria não muda mais.')
}

// Before the order is finished only the arrival changes; afterwards only the departure.
export function openStage(order: ServiceOrder, inspection: Inspection): Stage {
  if (order.status !== 'finished') {
    refuseAccepted(inspection)
    return 'intake'
  }
  refuseDelivered(inspection)
  return 'delivery'
}

function onOrder<T>(orderId: string, work: (order: ServiceOrder) => T): Promise<T> {
  return updateDatabase((database) => {
    const order = database.orders.find((candidate) => candidate.id === orderId)
    if (!order) throw new DomainError('Ordem de serviço não encontrada.')
    return work(order)
  })
}

function onInspection<T>(orderId: string, work: (inspection: Inspection, order: ServiceOrder) => T) {
  return onOrder(orderId, (order) => {
    if (!order.inspection) throw new DomainError('Preencha a vistoria primeiro.')
    return work(order.inspection, order)
  })
}

// A damage or a photo coming or going, counted as a new revision.
function change<T>(orderId: string, work: (inspection: Inspection, stage: Stage) => T) {
  return onInspection(orderId, (inspection, order) => {
    const result = work(inspection, openStage(order, inspection))
    inspection.revision += 1
    return result
  })
}

function checkOut<T>(orderId: string, work: (inspection: Inspection, order: ServiceOrder) => T) {
  return onOrder(orderId, (order) => {
    if (order.status !== 'finished') throw new DomainError('Conclua a ordem antes de entregar o carro.')
    if (!order.inspection) throw new DomainError('Preencha a vistoria primeiro.')
    refuseDelivered(order.inspection)
    return work(order.inspection, order)
  })
}

// The mileage belongs to the order. A departure checked against the old arrival is dropped.
export function saveChecklist(orderId: string, { mileageKm, ...checklist }: ChecklistInput) {
  return onOrder(orderId, (order) => {
    if (order.status === 'finished') throw new DomainError('Ordem concluída. Reabra para alterar.')
    const current = order.inspection
    if (current) refuseAccepted(current)
    order.mileageKm = mileageKm
    order.inspection = {
      damages: [],
      photos: [],
      acceptance: null,
      handover: null,
      ...current,
      ...checklist,
      delivery: null,
      revision: (current?.revision ?? 0) + 1,
    }
  })
}

export function addDamage(orderId: string, input: DamageInput) {
  return change(orderId, (inspection, stage) => {
    if (inspection.damages.length >= mostDamages) throw new DomainError('Limite de avarias atingido.')
    inspection.damages.push({ ...input, stage, id: crypto.randomUUID() })
  })
}

export function removeDamage(orderId: string, damageId: string): Promise<string[]> {
  return change(orderId, (inspection, stage) => {
    if (!inspection.damages.some((damage) => damage.id === damageId && damage.stage === stage)) {
      throw new DomainError('Avaria não encontrada.')
    }
    const gone = inspection.photos.filter((photo) => photo.damageId === damageId)
    inspection.damages = inspection.damages.filter((damage) => damage.id !== damageId)
    inspection.photos = inspection.photos.filter((photo) => photo.damageId !== damageId)
    return gone.map((photo) => photo.fileName)
  })
}

export function addInspectionPhoto(orderId: string, target: Pick<InspectionPhoto, 'view' | 'damageId' | 'fileName'>) {
  return change(orderId, (inspection, stage) => {
    const damaged = inspection.damages.some((damage) => damage.id === target.damageId && damage.stage === stage)
    if (target.damageId && !damaged) throw new DomainError('Avaria não encontrada.')
    if (inspection.photos.length >= mostPhotos) throw new DomainError('Limite de fotos atingido.')
    inspection.photos.push({ ...target, stage, id: crypto.randomUUID() })
  })
}

export function removeInspectionPhoto(orderId: string, photoId: string): Promise<string[]> {
  return change(orderId, (inspection, stage) => {
    const photo = inspection.photos.find((candidate) => candidate.id === photoId && candidate.stage === stage)
    if (!photo) throw new DomainError('Foto não encontrada.')
    inspection.photos = inspection.photos.filter((candidate) => candidate !== photo)
    return [photo.fileName]
  })
}

type Acceptance = { by: 'signature' | 'link'; name: string; revision: number; signature?: string }

export function acceptInspection(orderId: string, { by, name, revision, signature }: Acceptance) {
  return onInspection(orderId, (inspection) => {
    refuseDelivered(inspection)
    refuseAccepted(inspection)
    if (inspection.revision !== revision) throw new DomainError('A vistoria mudou. Confira de novo antes de aceitar.')
    inspection.acceptance = { by, name, signature: signature ?? null, at: new Date().toISOString() }
  })
}

export function saveDelivery(orderId: string, input: DeliveryInput) {
  return checkOut(orderId, (inspection, order) => {
    if (input.mileageKm < order.mileageKm) {
      throw new DomainError('A quilometragem não pode ser menor que a da entrada.')
    }
    inspection.delivery = input
    inspection.revision += 1
  })
}

export function signDelivery(orderId: string, { name, signature }: { name: string; signature: string }) {
  return checkOut(orderId, (inspection) => {
    if (!inspection.delivery) throw new DomainError('Salve a conferência de entrega primeiro.')
    inspection.handover = { receiverName: name, signature, at: new Date().toISOString() }
  })
}

type Compared = {
  fuelLevel: Inspection['fuelLevel']
  items: Inspection['items']
  damages: { stage: Stage }[]
  delivery: Inspection['delivery']
}

// What is not leaving the way it arrived.
export function deliveryDifferences<T extends Compared>({ fuelLevel, items, damages, delivery }: T) {
  const level = (value: string) => fuelLevels.findIndex((entry) => entry.value === value)
  return {
    missingItems: checklistItems
      .map((item) => item.value)
      .filter((item) => items[item] === 'present' && delivery?.items[item] === 'missing'),
    lessFuel: !!delivery && level(delivery.fuelLevel) < level(fuelLevel),
    newDamages: damages.filter((damage): damage is T['damages'][number] => damage.stage === 'delivery'),
  }
}

export type ClientInspection = ReturnType<typeof toClientInspection>

// Copies allowed fields one by one: no names, signatures or internal ids.
export type InspectionProgress = { acceptance: unknown; delivered: boolean } | null

export type InspectionStage = 'pending' | 'waiting' | 'accepted' | 'delivery' | 'delivered'

export function inspectionStage(progress: InspectionProgress, finished: boolean): InspectionStage {
  if (!progress) return 'pending'
  if (progress.delivered) return 'delivered'
  if (finished) return 'delivery'
  return progress.acceptance ? 'accepted' : 'waiting'
}

export const inspectionStageLabels: Record<InspectionStage, string> = {
  pending: 'Vistoria pendente',
  waiting: 'Aguardando o aceite do cliente',
  accepted: 'Entrada aceita pelo cliente',
  delivery: 'Falta conferir a entrega',
  delivered: 'Carro entregue e conferido',
}

export function toClientInspection(inspection: Inspection) {
  const { acceptance, handover } = inspection
  return {
    revision: inspection.revision,
    fuelLevel: inspection.fuelLevel,
    items: inspection.items,
    warningLights: inspection.warningLights,
    belongings: inspection.belongings,
    notes: inspection.notes,
    acceptance: acceptance && { by: acceptance.by, at: acceptance.at },
    damages: inspection.damages.map(({ id, stage, part, kind, note }) => ({
      stage,
      part,
      kind,
      note,
      photos: inspection.photos.filter((photo) => photo.damageId === id).map((photo) => photo.fileName),
    })),
    photos: inspection.photos
      .filter((photo) => !photo.damageId)
      .map(({ stage, view, fileName }) => ({ stage, view, fileName })),
    delivery: inspection.delivery,
    deliveredAt: handover?.at ?? null,
  }
}
