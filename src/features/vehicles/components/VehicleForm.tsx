'use client'

import type { Vehicle } from '@/shared/data/model'
import { ActionForm } from '@/shared/ui/ActionForm'
import { VehicleFields } from '@/shared/ui/VehicleFields'
import { saveVehicleAction } from '../actions'

export function VehicleForm({ customerId, vehicle }: { customerId: string; vehicle?: Vehicle }) {
  return (
    <ActionForm action={saveVehicleAction.bind(null, { id: vehicle?.id ?? null, customerId })} submitLabel={vehicle ? 'Salvar alterações' : 'Cadastrar veículo'}>
      <VehicleFields defaults={vehicle} />
    </ActionForm>
  )
}
