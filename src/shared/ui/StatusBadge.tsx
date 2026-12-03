import type { OrderStatus } from '@/shared/data/model'
import { Badge } from './Badge'
import { orderStatuses } from './orderStatus'

export function StatusBadge({ status }: { status: OrderStatus }) {
  const { label, tone, icon } = orderStatuses[status]
  return <Badge label={label} tone={tone} icon={icon} />
}
