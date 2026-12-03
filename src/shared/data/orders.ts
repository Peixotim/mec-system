import { insertCustomer } from './customers'
import { DomainError } from './errors'
import type { Database, OrderStatus, PhotoKind, QuoteItem, ServiceOrder } from './model'
import type { CustomerInput, EntryInput, ItemInput, OrderInput, VehicleInput } from './schemas'
import { formatOrderNumber } from '@/shared/lib/orderNumber'
import { matchesSearch } from './search'
import { updateDatabase } from './store'
import { insertVehicle } from './vehicles'

export type OrderFilter = { status?: OrderStatus; search?: string; vehicleId?: string }

export function listOrders({ orders, vehicles, customers }: Database, { status, search = '', vehicleId }: OrderFilter = {}): ServiceOrder[] {
  return orders
    .filter((order) => {
      const vehicle = vehicles.find((candidate) => candidate.id === order.vehicleId)
      const owner = customers.find((candidate) => candidate.id === vehicle?.customerId)
      return (
        (!status || order.status === status) &&
        (!vehicleId || order.vehicleId === vehicleId) &&
        matchesSearch(search, [vehicle?.plate ?? '', vehicle?.model ?? '', owner?.name ?? '', formatOrderNumber(order.number)])
      )
    })
    .sort((a, b) => b.number - a.number)
}

export function getOrder(database: Database, id: string): ServiceOrder | null {
  return database.orders.find((order) => order.id === id) ?? null
}

export function getOrderByToken(database: Database, token: string): ServiceOrder | null {
  return database.orders.find((order) => order.token === token) ?? null
}

function insertOrder(database: Database, input: OrderInput & { vehicleId: string }): ServiceOrder {
  if (!database.vehicles.some((vehicle) => vehicle.id === input.vehicleId)) {
    throw new DomainError('Veículo não encontrado.')
  }
  const order: ServiceOrder = {
    ...input,
    id: crypto.randomUUID(),
    token: crypto.randomUUID(),
    number: database.nextOrderNumber++,
    status: 'open',
    entries: [],
    items: [],
    createdAt: new Date().toISOString(),
    finishedAt: null,
  }
  database.orders.push(order)
  return order
}

export function createOrder(input: OrderInput & { vehicleId: string }): Promise<ServiceOrder> {
  return updateDatabase((database) => insertOrder(database, input))
}

export function createIntake(input: { customer: CustomerInput; vehicle: VehicleInput; order: OrderInput }) {
  return updateDatabase((database) => {
    const owner =
      database.customers.find((customer) => customer.phone === input.customer.phone) ??
      insertCustomer(database, input.customer)
    const vehicle = insertVehicle(database, { ...input.vehicle, customerId: owner.id })
    return insertOrder(database, { ...input.order, vehicleId: vehicle.id })
  })
}

function findOrder(database: Database, orderId: string) {
  const order = database.orders.find((candidate) => candidate.id === orderId)
  if (!order) throw new DomainError('Ordem de serviço não encontrada.')
  return order
}

function editOrder<T>(orderId: string, edit: (order: ServiceOrder) => T): Promise<T> {
  return updateDatabase((database) => {
    const order = findOrder(database, orderId)
    if (order.status === 'finished') throw new DomainError('Ordem concluída. Reabra para alterar.')
    return edit(order)
  })
}

function findEntry(order: ServiceOrder, entryId: string) {
  const entry = order.entries.find((candidate) => candidate.id === entryId)
  if (!entry) throw new DomainError('Serviço não encontrado.')
  return entry
}

export function setStatus(orderId: string, from: OrderStatus, to: OrderStatus): Promise<void> {
  return updateDatabase((database) => {
    const order = findOrder(database, orderId)
    if (order.status === to) return
    if (order.status !== from) throw new DomainError('A ordem mudou em outra tela. Recarregue a página.')
    order.status = to
    order.finishedAt = to === 'finished' ? new Date().toISOString() : null
  })
}

export function addEntry(orderId: string, input: EntryInput) {
  return editOrder(orderId, (order) => {
    order.entries.push({ ...input, id: crypto.randomUUID(), photos: [], createdAt: new Date().toISOString() })
  })
}

export function removeEntry(orderId: string, entryId: string): Promise<string[]> {
  return editOrder(orderId, (order) => {
    const fileNames = findEntry(order, entryId).photos.map((photo) => photo.fileName)
    order.entries = order.entries.filter((entry) => entry.id !== entryId)
    return fileNames
  })
}

export function addPhoto(orderId: string, entryId: string, kind: PhotoKind, fileName: string) {
  return editOrder(orderId, (order) => {
    findEntry(order, entryId).photos.push({ id: crypto.randomUUID(), kind, fileName })
  })
}

export function removePhoto(orderId: string, entryId: string, photoId: string): Promise<string[]> {
  return editOrder(orderId, (order) => {
    const entry = findEntry(order, entryId)
    const removed = entry.photos.filter((photo) => photo.id === photoId)
    entry.photos = entry.photos.filter((photo) => photo.id !== photoId)
    return removed.map((photo) => photo.fileName)
  })
}

export function addItem(orderId: string, input: ItemInput) {
  return editOrder(orderId, (order) => {
    order.items.push({ ...input, id: crypto.randomUUID() })
  })
}

export function removeItem(orderId: string, itemId: string) {
  return editOrder(orderId, (order) => {
    order.items = order.items.filter((item) => item.id !== itemId)
  })
}

export function orderTotals(items: QuoteItem[]) {
  const sum = (unit: (item: QuoteItem) => number) => items.reduce((total, item) => total + item.quantity * unit(item), 0)
  const priceCents = sum((item) => item.unitPriceCents)
  const costCents = sum((item) => item.unitCostCents)
  return { priceCents, costCents, marginCents: priceCents - costCents }
}
