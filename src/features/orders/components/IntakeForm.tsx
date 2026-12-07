'use client'

import { Gauge } from 'lucide-react'
import type { ReactNode } from 'react'
import { ActionForm } from '@/shared/ui/ActionForm'
import { CustomerFields } from '@/shared/ui/CustomerFields'
import { TextArea } from '@/shared/ui/TextArea'
import { TextField } from '@/shared/ui/TextField'
import { VehicleFields } from '@/shared/ui/VehicleFields'
import { openOrderAction, type OpenTarget } from '../actions'

function Group({ step, legend, children }: { step: number; legend: string; children: ReactNode }) {
  return (
    <fieldset className="grid gap-4 rounded-xl bg-surface p-5 shadow-card">
      <legend className="float-left mb-1 flex w-full items-center gap-3 font-display text-lg font-extrabold tracking-[-0.02em]">
        <span aria-hidden className="grid size-8 place-items-center rounded-full bg-fg font-label text-sm font-bold text-page">
          {step}
        </span>
        {legend}
      </legend>
      {children}
    </fieldset>
  )
}

type IntakeFormProps = { vehicleId?: string; customer?: { id: string }; plate?: string }

function targetOf({ vehicleId, customer }: IntakeFormProps): OpenTarget {
  if (vehicleId) return { vehicleId }
  return customer ? { customerId: customer.id } : null
}

export function IntakeForm({ vehicleId, customer, plate }: IntakeFormProps) {
  const steps = vehicleId ? ['Atendimento'] : customer ? ['Veículo', 'Atendimento'] : ['Cliente', 'Veículo', 'Atendimento']
  const step = (legend: string) => steps.indexOf(legend) + 1

  return (
    <ActionForm action={openOrderAction.bind(null, targetOf({ vehicleId, customer }))} submitLabel="Abrir ordem de serviço" pendingLabel="Abrindo…">
      {!vehicleId && !customer && (
        <Group step={step('Cliente')} legend="Cliente">
          <CustomerFields />
        </Group>
      )}
      {!vehicleId && (
        <Group step={step('Veículo')} legend="Veículo">
          <VehicleFields plate={plate} />
        </Group>
      )}
      <Group step={step('Atendimento')} legend="Atendimento">
        <TextArea label="O que o cliente relatou" name="complaint" placeholder="Barulho na suspensão dianteira ao passar em lombada" required />
        <TextField label="Quilometragem" name="mileageKm" icon={Gauge} inputMode="numeric" autoComplete="off" placeholder="61200" required />
      </Group>
    </ActionForm>
  )
}
