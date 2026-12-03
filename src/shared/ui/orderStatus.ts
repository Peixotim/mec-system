import { CheckCircle2, CircleDot, Hourglass, Wrench, type LucideIcon } from 'lucide-react'
import type { OrderStatus } from '@/shared/data/model'
import type { Tone } from './Badge'

export const orderStatuses: Record<OrderStatus, { label: string; short: string; tone: Tone; icon: LucideIcon }> = {
  open: { label: 'Aberta', short: 'Aberta', tone: 'info', icon: CircleDot },
  awaitingApproval: { label: 'Aguardando aprovação', short: 'Aguardando', tone: 'warn', icon: Hourglass },
  inProgress: { label: 'Em execução', short: 'Em execução', tone: 'action', icon: Wrench },
  finished: { label: 'Concluída', short: 'Concluída', tone: 'ok', icon: CheckCircle2 },
}

export const orderStages: OrderStatus[] = ['open', 'awaitingApproval', 'inProgress', 'finished']
