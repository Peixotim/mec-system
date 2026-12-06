'use client'

import { Gauge } from 'lucide-react'
import type { ReactNode } from 'react'
import { ActionForm } from '@/shared/ui/ActionForm'
import { CustomerFields } from '@/shared/ui/CustomerFields'
import { TextArea } from '@/shared/ui/TextArea'
import { TextField } from '@/shared/ui/TextField'
import { VehicleFields } from '@/shared/ui/VehicleFields'
import { openOrderAction } from '../actions'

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

export function IntakeForm({ vehicleId, plate }: { vehicleId?: string; plate: string }) {
  const steps = vehicleId ? ['Atendimento'] : ['Cliente', 'Veículo', 'Atendimento']
  const step = (legend: string) => steps.indexOf(legend) + 1

  return (
    <ActionForm action={openOrderAction.bind(null, vehicleId ? { vehicleId } : null)} submitLabel="Abrir ordem de serviço" pendingLabel="Abrindo…">
      {!vehicleId && (
        <>
          <Group step={step('Cliente')} legend="Cliente">
            <CustomerFields />
          </Group>
          <Group step={step('Veículo')} legend="Veículo">
            <VehicleFields plate={plate} />
          </Group>
        </>
      )}
      <Group step={step('Atendimento')} legend="Atendimento">
        <TextArea label="O que o cliente relatou" name="complaint" placeholder="Barulho na suspensão dianteira ao passar em lombada" required />
        <TextField label="Quilometragem" name="mileageKm" icon={Gauge} inputMode="numeric" autoComplete="off" placeholder="61200" required />
      </Group>
    </ActionForm>
  )
}
