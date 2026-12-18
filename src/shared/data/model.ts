// The shapes the API answers with. Money is in cents and dates are ISO 8601.
import type { Role } from '@/shared/auth/permissions'

export type Staff = { id: string; name: string; username: string; role: Role }

export type Customer = { id: string; name: string; phone: string; createdAt: string; accessCode?: string }

export type Vehicle = { id: string; plate: string; brand: string; model: string; year: number }

export type CustomerSummary = Customer & { plates: string[]; vehicles: Vehicle[] }

export type VehicleStatus = 'inService' | 'ready' | 'noOrders'

export type VehicleWithStatus = Vehicle & { status: VehicleStatus }

export type CustomerDetail = Customer & { vehicles: VehicleWithStatus[] }

export type OwnedVehicle = VehicleWithStatus & { owner: { id: string; name: string } }

export type VehicleDetail = VehicleWithStatus & { owner: { id: string; name: string; phone: string }; orders: OrderSummary[] }

export type OrderStatus = 'open' | 'awaitingApproval' | 'inProgress' | 'finished'

export type InspectionProgress = { accepted: boolean; delivered: boolean; damages?: number; photos?: number }

export type OrderSummary = {
  id: string
  number: number
  status: OrderStatus
  complaint: string
  createdAt: string
  finishedAt: string | null
  entryCount: number
  totalCents: number
  vehicle: Vehicle
  owner: { id: string; name: string }
  inspection: Required<InspectionProgress> | null
}

export type TrashedOrder = OrderSummary & { deletedAt: string }

export type PhotoKind = 'before' | 'after'

export type Photo = { id: string; kind: PhotoKind; url: string }

export type ServiceEntry = { id: string; title: string; description: string; photos: Photo[]; createdAt: string }

// The cost only comes to who may see it.
export type QuoteItem = {
  id: string
  description: string
  kind: 'part' | 'labor'
  quantity: number
  unitPriceCents: number
  unitCostCents?: number
}

export type OrderTotals = { priceCents: number; costCents?: number; marginCents?: number }

export type QuoteApproval = { revision: number; approvedAt: string | null; approvedBy: string | null }

// How a customer got to an order: by the tracking link or signed in to their own area.
export type ClientAccess = { token: string } | { orderId: string }

export type OrderDetail = OrderSummary & {
  mileageKm: number
  token: string
  quote: QuoteApproval
  entries: ServiceEntry[]
  items: QuoteItem[]
  totals: OrderTotals
}

export type ClientOrder = {
  number: number
  status: OrderStatus
  complaint: string
  mileageKm: number
  createdAt: string
  finishedAt: string | null
  customerFirstName: string
  quote: QuoteApproval
  vehicle: Omit<Vehicle, 'id'>
  entries: { title: string; description: string; photos: Photo[] }[]
  items: (Omit<QuoteItem, 'id' | 'unitCostCents'> & { totalCents: number })[]
  totalCents: number
}

export type CustomerOverview = {
  customer: { name: string }
  vehicles: (Omit<Vehicle, 'id'> & {
    status: VehicleStatus
    orders: Pick<OrderSummary, 'id' | 'number' | 'status' | 'complaint' | 'entryCount' | 'createdAt' | 'totalCents'>[]
  })[]
}

export type Dashboard = {
  yard: { open: number; awaitingApproval: number; inProgress: number; total: number }
  oldestAwaitingAt: string | null
  // Only for who may see the revenue.
  month?: { finished: number; revenueCents: number; ticketCents: number | null; costCents?: number; marginCents?: number }
  previousMonthRevenueCents?: number
  revenueChange?: number | null
  recentTotalsCents?: number[]
}
