import type { OrderStatus } from '@/shared/data/model'
import type { Tone } from './Badge'

export const orderStatuses: Record<OrderStatus, { label: string; tone: Tone }> = {
  open: { label: 'Aberta', tone: 'neutral' },
  awaitingApproval: { label: 'Aguardando aprovação', tone: 'warn' },
  inProgress: { label: 'Em execução', tone: 'action' },
  finished: { label: 'Concluída', tone: 'ok' },
}
