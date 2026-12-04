'use client'

import { checklistItems, fuelLevels, labelOf, warningLights, type Inspection } from '@/shared/data/inspectionModel'
import { ActionForm } from '@/shared/ui/ActionForm'
import { TextArea } from '@/shared/ui/TextArea'
import { TextField } from '@/shared/ui/TextField'
import { saveChecklistAction, saveDeliveryAction } from '../actions'
import { ChoiceRow } from './ChoiceRow'

const states = [
  { value: 'present', label: 'Tem' },
  { value: 'missing', label: 'Não tem' },
] as const

type Answers = Pick<Inspection, 'fuelLevel' | 'items'>

function FuelAndItems({ answers, arrival }: { answers?: Answers | null; arrival?: Inspection }) {
  return (
    <>
      <ChoiceRow
        legend="Combustível"
        name="fuelLevel"
        options={fuelLevels}
        defaultValue={answers?.fuelLevel}
        hint={arrival && `Entrada: ${labelOf(fuelLevels, arrival.fuelLevel)}`}
      />
      <div className="grid gap-4 md:grid-cols-2 lg:gap-x-6 lg:gap-y-5">
        {checklistItems.map(({ value, label }) => (
          <ChoiceRow
            key={value}
            legend={label}
            name={`item.${value}`}
            options={states}
            defaultValue={answers?.items[value]}
            hint={arrival && `Entrada: ${labelOf(states, arrival.items[value])}`}
          />
        ))}
      </div>
    </>
  )
}

export function ChecklistForm({ orderId, inspection, mileageKm }: { orderId: string; inspection?: Inspection; mileageKm: number }) {
  return (
    <ActionForm action={saveChecklistAction.bind(null, orderId)} submitLabel="Salvar e continuar">
      <TextField label="Quilometragem na entrada" name="mileageKm" inputMode="numeric" defaultValue={mileageKm} />
      <FuelAndItems answers={inspection} />
      <fieldset className="grid gap-2">
        <legend className="mb-2 font-bold lg:text-[17px]">Luzes acesas no painel</legend>
        <div className="flex flex-wrap gap-2">
          {warningLights.map(({ value, label }) => (
            <label
              key={value}
              className="press flex min-h-11 cursor-pointer items-center rounded-full px-4 text-sm lg:min-h-12 lg:px-5 lg:text-[15px] font-semibold shadow-[inset_0_0_0_1px_var(--border-control)] has-checked:bg-fg has-checked:text-page has-focus-visible:outline-2 has-focus-visible:outline-link"
            >
              <input type="checkbox" name="warningLights" value={value} defaultChecked={inspection?.warningLights.includes(value)} className="sr-only" />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <TextArea label="Pertences deixados no carro" name="belongings" maxLength={1000} defaultValue={inspection?.belongings} placeholder="Cadeirinha, óculos, ferramentas" />
      <TextArea label="Observações" name="notes" maxLength={1000} defaultValue={inspection?.notes} />
    </ActionForm>
  )
}

export function DeliveryForm({ orderId, inspection, mileageKm }: { orderId: string; inspection: Inspection; mileageKm: number }) {
  const { delivery } = inspection
  return (
    <ActionForm action={saveDeliveryAction.bind(null, orderId)} submitLabel="Salvar e continuar">
      <FuelAndItems answers={delivery} arrival={inspection} />
      <TextField
        label="Quilometragem na saída"
        name="mileageKm"
        inputMode="numeric"
        defaultValue={delivery?.mileageKm}
        hint={`Entrada: ${mileageKm.toLocaleString('pt-BR')} km`}
      />
      <TextArea label="Observações da entrega" name="notes" maxLength={1000} defaultValue={delivery?.notes} />
    </ActionForm>
  )
}
