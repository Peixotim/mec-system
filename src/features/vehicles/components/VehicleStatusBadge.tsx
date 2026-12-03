import type { VehicleStatus } from '@/shared/data/vehicles'
import { Badge, type Tone } from '@/shared/ui/Badge'

const statuses: Record<VehicleStatus, { label: string; tone: Tone }> = {
  inService: { label: 'Em serviço', tone: 'action' },
  ready: { label: 'Pronto', tone: 'ok' },
  noOrders: { label: 'Sem ordens', tone: 'neutral' },
}

export function VehicleStatusBadge({ status }: { status: VehicleStatus }) {
  return <Badge {...statuses[status]} />
}
