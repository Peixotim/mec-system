// The values mirror the API; the labels are what people read.
export const fuelLevels = [
  { value: 'empty', label: 'Vazio' },
  { value: 'quarter', label: '1/4' },
  { value: 'half', label: '1/2' },
  { value: 'threeQuarters', label: '3/4' },
  { value: 'full', label: 'Cheio' },
] as const

export const checklistItems = [
  { value: 'spareTire', label: 'Estepe' },
  { value: 'jack', label: 'Macaco' },
  { value: 'wheelWrench', label: 'Chave de roda' },
  { value: 'warningTriangle', label: 'Triângulo' },
  { value: 'floorMats', label: 'Tapetes' },
  { value: 'radio', label: 'Rádio ou multimídia' },
  { value: 'antenna', label: 'Antena' },
  { value: 'hubcaps', label: 'Calotas' },
  { value: 'documents', label: 'Documento do carro' },
  { value: 'spareKey', label: 'Chave reserva' },
] as const

export const warningLights = [
  { value: 'engine', label: 'Injeção' },
  { value: 'oil', label: 'Óleo' },
  { value: 'battery', label: 'Bateria' },
  { value: 'temperature', label: 'Temperatura' },
  { value: 'abs', label: 'ABS' },
  { value: 'airbag', label: 'Airbag' },
  { value: 'brake', label: 'Freio' },
  { value: 'fuel', label: 'Reserva' },
] as const

// In the order they sit on the car seen from above, three to a row; wide ones take a whole row.
export const carParts = [
  { value: 'frontBumper', label: 'Para-choque dianteiro', wide: true },
  { value: 'headlights', label: 'Faróis', wide: true },
  { value: 'frontLeftWheel', label: 'Roda dianteira esquerda', wide: false },
  { value: 'hood', label: 'Capô', wide: false },
  { value: 'frontRightWheel', label: 'Roda dianteira direita', wide: false },
  { value: 'frontLeftFender', label: 'Para-lama dianteiro esquerdo', wide: false },
  { value: 'windshield', label: 'Para-brisa', wide: false },
  { value: 'frontRightFender', label: 'Para-lama dianteiro direito', wide: false },
  { value: 'leftMirror', label: 'Retrovisor esquerdo', wide: false },
  { value: 'interior', label: 'Interior', wide: false },
  { value: 'rightMirror', label: 'Retrovisor direito', wide: false },
  { value: 'frontLeftDoor', label: 'Porta dianteira esquerda', wide: false },
  { value: 'roof', label: 'Teto', wide: false },
  { value: 'frontRightDoor', label: 'Porta dianteira direita', wide: false },
  { value: 'rearLeftDoor', label: 'Porta traseira esquerda', wide: false },
  { value: 'rearWindow', label: 'Vidro traseiro', wide: false },
  { value: 'rearRightDoor', label: 'Porta traseira direita', wide: false },
  { value: 'rearLeftFender', label: 'Lateral traseira esquerda', wide: false },
  { value: 'trunk', label: 'Porta-malas', wide: false },
  { value: 'rearRightFender', label: 'Lateral traseira direita', wide: false },
  { value: 'rearLeftWheel', label: 'Roda traseira esquerda', wide: false },
  { value: 'taillights', label: 'Lanternas', wide: false },
  { value: 'rearRightWheel', label: 'Roda traseira direita', wide: false },
  { value: 'rearBumper', label: 'Para-choque traseiro', wide: true },
] as const

export const damageKinds = [
  { value: 'scratch', label: 'Risco' },
  { value: 'dent', label: 'Amassado' },
  { value: 'crack', label: 'Trinca' },
  { value: 'broken', label: 'Quebrado' },
  { value: 'missing', label: 'Faltando peça' },
  { value: 'paint', label: 'Pintura' },
] as const

export const photoViews = [
  { value: 'front', label: 'Frente' },
  { value: 'rear', label: 'Traseira' },
  { value: 'left', label: 'Lado esquerdo' },
  { value: 'right', label: 'Lado direito' },
  { value: 'dashboard', label: 'Painel' },
] as const

export const labelOf = <T extends string>(list: readonly { value: T; label: string }[], value: T) =>
  list.find((entry) => entry.value === value)!.label

type Value<T extends readonly { value: string }[]> = T[number]['value']

export type FuelLevel = Value<typeof fuelLevels>
export type ChecklistItem = Value<typeof checklistItems>
export type ChecklistItems = Record<ChecklistItem, 'present' | 'missing'>
export type WarningLight = Value<typeof warningLights>
export type CarPart = Value<typeof carParts>
export type DamageKind = Value<typeof damageKinds>
export type PhotoView = Value<typeof photoViews> | 'damage'
export type Stage = 'intake' | 'delivery'

export type Damage = { id: string; stage: Stage; part: CarPart; kind: DamageKind; note: string }

export type InspectionPhoto = { id: string; stage: Stage; view: PhotoView; damageId: string | null; url: string }

export type Delivery = { fuelLevel: FuelLevel; items: ChecklistItems; mileageKm: number; notes: string }

// Names of who signed only come to the staff.
export type Inspection = {
  fuelLevel: FuelLevel
  items: ChecklistItems
  warningLights: WarningLight[]
  belongings: string
  notes: string
  // Grows with every change, so nobody accepts a version they did not see.
  revision: number
  acceptance: { by: 'signature' | 'link'; at: string; name?: string } | null
  damages: Damage[]
  photos: InspectionPhoto[]
  delivery: (Delivery & { deliveredAt: string | null; receiverName?: string }) | null
}

export type InspectionAnswer = { inspection: Inspection | null }
