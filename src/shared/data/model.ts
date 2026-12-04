import type { Role } from '@/shared/auth/permissions'
import type { Inspection } from './inspectionModel'

export type Staff = {
  id: string
  name: string
  username: string
  role: Role
  salt: string
  passwordHash: string
  createdAt: string
}

export type Customer = { id: string; name: string; phone: string; accessCode: string; createdAt: string }

export type Vehicle = {
  id: string
  customerId: string
  plate: string
  brand: string
  model: string
  year: number
  createdAt: string
}

export type OrderStatus = 'open' | 'awaitingApproval' | 'inProgress' | 'finished'

export type PhotoKind = 'before' | 'after'

export type Photo = { id: string; kind: PhotoKind; fileName: string }

export type ServiceEntry = { id: string; title: string; description: string; photos: Photo[]; createdAt: string }

export type QuoteItem = {
  id: string
  description: string
  kind: 'part' | 'labor'
  quantity: number
  unitPriceCents: number
  unitCostCents: number
}

export type ServiceOrder = {
  id: string
  number: number
  vehicleId: string
  token: string
  complaint: string
  mileageKm: number
  status: OrderStatus
  entries: ServiceEntry[]
  items: QuoteItem[]
  createdAt: string
  finishedAt: string | null
  inspection?: Inspection
}

export type Database = {
  staff: Staff[]
  customers: Customer[]
  vehicles: Vehicle[]
  orders: ServiceOrder[]
  nextOrderNumber: number
}
