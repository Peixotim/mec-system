import { ChevronRight } from 'lucide-react'
import Link from 'next/link'
import type { Vehicle } from '@/shared/data/model'
import type { VehicleStatus } from '@/shared/data/vehicles'
import { panelClasses } from '@/shared/ui/panelClasses'
import { VehicleStatusBadge } from './VehicleStatusBadge'

export function VehicleList({ vehicles }: { vehicles: (Vehicle & { status: VehicleStatus })[] }) {
  return (
    <ul className={`${panelClasses} divide-y divide-line overflow-hidden`}>
      {vehicles.map((vehicle) => (
        <li key={vehicle.id}>
          <Link href={`/veiculos/${vehicle.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-subtle">
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold">
                {vehicle.brand} {vehicle.model} {vehicle.year}
              </span>
              <span className="block text-sm text-muted tabular-nums">{vehicle.plate}</span>
            </span>
            <VehicleStatusBadge status={vehicle.status} />
            <ChevronRight size={18} aria-hidden className="text-muted" />
          </Link>
        </li>
      ))}
    </ul>
  )
}
