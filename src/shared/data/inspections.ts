import { checklistItems, fuelLevels, type Inspection, type Stage } from './inspectionModel'
import type { InspectionProgress } from './model'

export type InspectionStage = 'pending' | 'waiting' | 'accepted' | 'delivery' | 'delivered'

export function inspectionStage(progress: Pick<InspectionProgress, 'accepted' | 'delivered'> | null, finished: boolean): InspectionStage {
  if (!progress) return 'pending'
  if (progress.delivered) return 'delivered'
  if (finished) return 'delivery'
  return progress.accepted ? 'accepted' : 'waiting'
}

export const inspectionStageLabels: Record<InspectionStage, string> = {
  pending: 'Vistoria pendente',
  waiting: 'Aguardando o aceite do cliente',
  accepted: 'Entrada aceita pelo cliente',
  delivery: 'Falta conferir a entrega',
  delivered: 'Carro entregue e conferido',
}

export const progressOf = (inspection: Inspection | null) =>
  inspection && { accepted: !!inspection.acceptance, delivered: !!inspection.delivery?.deliveredAt }

export type InspectionReport = ReturnType<typeof inspectionReport>

// The read only document of an inspection, with the photos next to what they show.
export function inspectionReport({ damages, photos, ...inspection }: Inspection) {
  return {
    ...inspection,
    damages: damages.map(({ id, stage, part, kind, note }) => ({
      stage,
      part,
      kind,
      note,
      photos: photos.filter((photo) => photo.damageId === id).map((photo) => photo.url),
    })),
    photos: photos.filter((photo) => !photo.damageId).map(({ stage, view, url }) => ({ stage, view, url })),
    deliveredAt: inspection.delivery?.deliveredAt ?? null,
  }
}

type Compared = {
  fuelLevel: Inspection['fuelLevel']
  items: Inspection['items']
  damages: { stage: Stage }[]
  delivery: Pick<NonNullable<Inspection['delivery']>, 'fuelLevel' | 'items'> | null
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
