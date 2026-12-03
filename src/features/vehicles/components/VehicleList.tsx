import { ChevronRight } from 'lucide-react'
import Link from 'next/link'
import type { Vehicle } from '@/shared/data/model'
import type { VehicleStatus } from '@/shared/data/vehicles'
import { PlateTag } from '@/shared/ui/PlateTag'
import { VehicleStatusBadge } from './VehicleStatusBadge'

export function VehicleList({ vehicles }: { vehicles: (Vehicle & { status: VehicleStatus })[] }) {
  return (
    <div className="@container">
      <ul className="grid gap-3 @xl:grid-cols-2">
        {vehicles.map((vehicle) => (
          <li key={vehicle.id}>
            <Link href={`/veiculos/${vehicle.id}`} className="press lift group grid h-full gap-4 rounded-xl bg-surface p-5 shadow-card">
              <span className="flex items-start justify-between gap-3">
                <PlateTag plate={vehicle.plate} />
                <VehicleStatusBadge status={vehicle.status} />
              </span>
              <span className="flex items-center gap-3">
                <span className="min-w-0 flex-1 truncate font-display text-xl font-extrabold tracking-[-0.03em]">
                  {vehicle.brand} {vehicle.model} {vehicle.year}
                </span>
                <ChevronRight size={18} aria-hidden className="shrink-0 text-muted transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
