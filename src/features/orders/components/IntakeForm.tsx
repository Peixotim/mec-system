'use client'

import type { ReactNode } from 'react'
import { ActionForm } from '@/shared/ui/ActionForm'
import { CustomerFields } from '@/shared/ui/CustomerFields'
import { TextArea } from '@/shared/ui/TextArea'
import { TextField } from '@/shared/ui/TextField'
import { VehicleFields } from '@/shared/ui/VehicleFields'
import { openOrderAction } from '../actions'

function Group({ legend, children }: { legend: string; children: ReactNode }) {
  return (
    <fieldset className="grid gap-4">
      <legend className="mb-3 text-lg font-semibold">{legend}</legend>
      {children}
    </fieldset>
  )
}

export function IntakeForm({ vehicleId, plate }: { vehicleId?: string; plate: string }) {
  return (
    <ActionForm action={openOrderAction.bind(null, vehicleId ?? null)} submitLabel="Abrir ordem de serviço" pendingLabel="Abrindo…">
      {!vehicleId && (
        <>
          <Group legend="Cliente">
            <CustomerFields />
          </Group>
          <Group legend="Veículo">
            <VehicleFields plate={plate} />
          </Group>
        </>
      )}
      <Group legend="Atendimento">
        <TextArea label="O que o cliente relatou" name="complaint" required />
        <TextField label="Quilometragem" name="mileageKm" inputMode="numeric" autoComplete="off" required />
      </Group>
    </ActionForm>
  )
}
