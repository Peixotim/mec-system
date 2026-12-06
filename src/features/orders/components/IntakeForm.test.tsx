import { render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { IntakeForm } from './IntakeForm'

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }))
vi.mock('../actions', () => ({ openOrderAction: vi.fn() }))

const visit = ['O que o cliente relatou', 'Quilometragem']
const car = ['Placa', 'Marca', 'Modelo', 'Ano']
const customer = ['Nome do cliente', 'Celular com DDD', 'Código de acesso']

function present(labels: string[]) {
  return labels.map((label) => screen.queryByLabelText(label) !== null)
}

test('a registered customer gets the car and the visit, without being typed again', () => {
  render(<IntakeForm customer={{ id: 'customer-1' }} />)

  expect(present([...customer, ...car, ...visit])).toEqual([false, false, false, true, true, true, true, true, true])
})

test('a registered car asks only for the visit', () => {
  render(<IntakeForm vehicleId="vehicle-1" />)

  expect(present([...customer, ...car, ...visit])).toEqual([false, false, false, false, false, false, false, true, true])
})

test('somebody new asks for the customer, the car and the visit', () => {
  render(<IntakeForm />)

  expect(present([...customer, ...car, ...visit])).toEqual([true, true, true, true, true, true, true, true, true])
})

test('the plate starts empty when none was typed, and filled when it was', () => {
  const { unmount } = render(<IntakeForm />)
  expect(screen.getByLabelText('Placa')).toHaveValue('')
  unmount()

  render(<IntakeForm plate="ABC1D23" />)
  expect(screen.getByLabelText('Placa')).toHaveValue('ABC1D23')
})
