import { z } from 'zod'
import { carParts, checklistItems, damageKinds, fuelLevels, warningLights, type ChecklistItem } from './inspectionModel'
import { integer, text } from './schemas'

const values = <T extends string>(list: readonly { value: T }[]) => list.map((entry) => entry.value) as [T, ...T[]]

const itemsMessage = 'Responda todos os itens.'
const state = z.enum(['present', 'missing'], itemsMessage)
const items = z.object(
  Object.fromEntries(checklistItems.map((item) => [item.value, state])) as Record<ChecklistItem, typeof state>,
)
const fuelLevel = z.enum(values(fuelLevels), 'Marque o combustível.')
const longText = text(0, 1000, '').default('')
const personName = text(2, 80, 'Informe o nome de quem assina.')
const revision = z.coerce.number().int()

const mileageKm = integer(0, 3_000_000, 'Informe a quilometragem.')

export const checklistSchema = z.object({
  fuelLevel,
  mileageKm,
  items,
  warningLights: z.array(z.enum(values(warningLights), 'Luz do painel inválida.')),
  belongings: longText,
  notes: longText,
})

export const damageSchema = z.object({
  part: z.enum(values(carParts), 'Escolha a parte do carro.'),
  kind: z.enum(values(damageKinds), 'Escolha o tipo de avaria.'),
  note: text(0, 300, '').default(''),
})

export const deliverySchema = z.object({
  fuelLevel,
  items,
  mileageKm,
  notes: longText,
})

export const signerSchema = z.object({ name: personName })

export const acceptSchema = z.object({ name: personName, revision })

export type ChecklistInput = z.infer<typeof checklistSchema>
export type DamageInput = z.infer<typeof damageSchema>
export type DeliveryInput = z.infer<typeof deliverySchema>
