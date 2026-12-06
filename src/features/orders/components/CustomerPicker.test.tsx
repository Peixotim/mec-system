import { render, screen, within } from '@testing-library/react'
import { expect, test } from 'vitest'
import type { CustomerSummary } from '@/shared/data/model'
import { CustomerPicker } from './CustomerPicker'

const joao: CustomerSummary = {
  id: 'customer-1',
  name: 'João Álvares',
  phone: '31911112222',
  createdAt: '2026-12-01T12:00:00Z',
  plates: ['ABC1D23', 'XYZ9A88'],
  vehicles: [
    { id: 'vehicle-1', plate: 'ABC1D23', brand: 'Honda', model: 'Civic', year: 2019 },
    { id: 'vehicle-2', plate: 'XYZ9A88', brand: 'Fiat', model: 'Argo', year: 2021 },
  ],
}

const bruna: CustomerSummary = { id: 'customer-2', name: 'Bruna', phone: '31933334444', createdAt: '2026-12-02T12:00:00Z', plates: [], vehicles: [] }

test('each car opens the order for its own plate', () => {
  render(<CustomerPicker customers={[joao, bruna]} newHref="/orders/new?new=1" />)

  const civic = screen.getByRole('link', { name: /Honda Civic 2019/ })
  const argo = screen.getByRole('link', { name: /Fiat Argo 2021/ })
  expect(civic).toHaveAttribute('href', '/orders/new?plate=ABC1D23')
  expect(argo).toHaveAttribute('href', '/orders/new?plate=XYZ9A88')
})

test('each customer offers a new car for themselves, with or without cars', () => {
  render(<CustomerPicker customers={[joao, bruna]} newHref="/orders/new?new=1" />)

  const links = screen.getAllByRole('link', { name: 'Novo carro deste cliente' })
  expect(links.map((link) => link.getAttribute('href'))).toEqual(['/orders/new?customer=customer-1', '/orders/new?customer=customer-2'])
})

test('shows the name and the phone of the customer', () => {
  render(<CustomerPicker customers={[joao]} newHref="/orders/new?new=1" />)

  expect(screen.getByText('João Álvares')).toBeInTheDocument()
  expect(screen.getByText('(31) 91111-2222')).toBeInTheDocument()
})

test('a customer without cars lists none', () => {
  render(<CustomerPicker customers={[bruna]} newHref="/orders/new?new=1" />)

  const card = screen.getByText('Bruna').closest('li') as HTMLElement
  expect(within(card).getAllByRole('link')).toHaveLength(1)
})

test('with nobody found it says so and offers to register both', () => {
  render(<CustomerPicker customers={[]} newHref="/orders/new?plate=ABC1D23" />)

  expect(screen.getByText('Nenhum cliente encontrado')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Cadastrar cliente e carro novos' })).toHaveAttribute('href', '/orders/new?plate=ABC1D23')
})

test('with customers found it still offers to register both', () => {
  render(<CustomerPicker customers={[joao]} newHref="/orders/new?new=1" />)

  expect(screen.getByRole('link', { name: 'Cadastrar cliente e carro novos' })).toHaveAttribute('href', '/orders/new?new=1')
})
