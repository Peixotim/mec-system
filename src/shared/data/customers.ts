import { randomUUID } from 'node:crypto'
import { DomainError } from './errors'
import type { Customer, Database } from './model'
import type { CustomerInput } from './schemas'
import { matchesSearch } from './search'
import { readDatabase, updateDatabase } from './store'

export async function listCustomers(search = ''): Promise<Customer[]> {
  const { customers, vehicles } = await readDatabase()
  return customers
    .filter((customer) => {
      const plates = vehicles.filter((vehicle) => vehicle.customerId === customer.id).map((vehicle) => vehicle.plate)
      return matchesSearch(search, [customer.name, customer.phone, ...plates])
    })
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
}

export async function getCustomer(id: string): Promise<Customer | null> {
  return (await readDatabase()).customers.find((customer) => customer.id === id) ?? null
}

export function insertCustomer(database: Database, input: CustomerInput): Customer {
  if (database.customers.some((customer) => customer.phone === input.phone)) {
    throw new DomainError('Já existe um cliente com este celular.')
  }
  const customer = { ...input, id: randomUUID(), createdAt: new Date().toISOString() }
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
