import { ClipboardList } from 'lucide-react'
import type { Vehicle } from '@/shared/data/model'
import type { VehicleStatus } from '@/shared/data/vehicles'
import { EmptyState } from '@/shared/ui/EmptyState'
import { OrderList, type OrderRow } from '@/shared/ui/OrderList'
import { VehicleStatusBadge } from './VehicleStatusBadge'

type VehicleHistoryProps = { vehicle: Vehicle; status: VehicleStatus; rows: OrderRow[] }

export function VehicleHistory({ vehicle, status, rows }: VehicleHistoryProps) {
  return (
    <section className="grid gap-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="min-w-0 truncate font-display text-xl font-extrabold tracking-[-0.03em]">
          {vehicle.brand} {vehicle.model} {vehicle.year}
        </h2>
        <VehicleStatusBadge status={status} />
      </div>
      {rows.length ? (
        <OrderList view="cards" rows={rows} />
      ) : (
        <EmptyState icon={ClipboardList} title="Nenhum serviço ainda" description="Quando a oficina abrir uma ordem para este carro, ela aparece aqui." />
      )}
    </section>
  )
}
