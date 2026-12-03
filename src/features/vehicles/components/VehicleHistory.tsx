import type { Vehicle } from '@/shared/data/model'
import type { VehicleStatus } from '@/shared/data/vehicles'
import { OrderList, type OrderRow } from '@/shared/ui/OrderList'
import { VehicleStatusBadge } from './VehicleStatusBadge'

type VehicleHistoryProps = { vehicle: Vehicle; status: VehicleStatus; rows: OrderRow[] }

export function VehicleHistory({ vehicle, status, rows }: VehicleHistoryProps) {
  return (
    <section className="grid gap-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">
            {vehicle.brand} {vehicle.model} {vehicle.year}
          </h2>
          <p className="text-sm text-muted tabular-nums">{vehicle.plate}</p>
        </div>
        <VehicleStatusBadge status={status} />
      </div>
      {rows.length ? <OrderList rows={rows} /> : <p className="text-muted">Nenhum serviço registrado.</p>}
    </section>
  )
}
