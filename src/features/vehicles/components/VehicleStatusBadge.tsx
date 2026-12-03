import { CheckCircle2, CircleDashed, Wrench, type LucideIcon } from 'lucide-react'
import type { VehicleStatus } from '@/shared/data/vehicles'
import { Badge, type Tone } from '@/shared/ui/Badge'

const statuses: Record<VehicleStatus, { label: string; tone: Tone; icon: LucideIcon }> = {
  inService: { label: 'Em serviço', tone: 'action', icon: Wrench },
  ready: { label: 'Pronto', tone: 'ok', icon: CheckCircle2 },
  noOrders: { label: 'Sem ordens', tone: 'neutral', icon: CircleDashed },
}

export function VehicleStatusBadge({ status }: { status: VehicleStatus }) {
  return <Badge {...statuses[status]} />
}
