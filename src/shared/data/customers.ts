import { DomainError } from './errors'
import type { Customer, Database } from './model'
import type { CustomerInput } from './schemas'
import { matchesSearch } from './search'
import { updateDatabase } from './store'

export function listCustomers({ customers, vehicles }: Database, search = ''): Customer[] {
  return customers
    .filter((customer) => {
      const plates = vehicles.filter((vehicle) => vehicle.customerId === customer.id).map((vehicle) => vehicle.plate)
      return matchesSearch(search, [customer.name, customer.phone, ...plates])
    })
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
}

export function getCustomer(database: Database, id: string): Customer | null {
  return database.customers.find((customer) => customer.id === id) ?? null
}

export function insertCustomer(database: Database, input: CustomerInput): Customer {
  if (database.customers.some((customer) => customer.phone === input.phone)) {
    throw new DomainError('Já existe um cliente com este celular.')
  }
  const customer = { ...input, id: crypto.randomUUID(), createdAt: new Date().toISOString() }
  database.customers.push(customer)
  return customer
}

export function saveCustomer(input: CustomerInput, id?: string): Promise<Customer> {
  return updateDatabase((database) => {
    if (!id) return insertCustomer(database, input)
    const customer = database.customers.find((candidate) => candidate.id === id)
    if (!customer) throw new DomainError('Cliente não encontrado.')
    if (database.customers.some((other) => other.id !== id && other.phone === input.phone)) {
      throw new DomainError('Já existe um cliente com este celular.')
    }
    return Object.assign(customer, input)
  })
}
