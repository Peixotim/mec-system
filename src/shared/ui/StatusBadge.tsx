import type { OrderStatus } from '@/shared/data/model'
import { Badge } from './Badge'
import { orderStatuses } from './orderStatus'

export function StatusBadge({ status }: { status: OrderStatus }) {
  return <Badge {...orderStatuses[status]} />
}
