import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeAll, beforeEach, expect, test, vi } from 'vitest'
import { trashOrderAction } from '../actions'
import { TrashOrderButton } from './TrashOrderButton'

const push = vi.fn()

vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }))
vi.mock('../actions', () => ({ trashOrderAction: vi.fn() }))

// jsdom does not implement the dialog methods.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.setAttribute('open', '')
  }
  HTMLDialogElement.prototype.close = function close() {
    this.removeAttribute('open')
  }
})

beforeEach(() => vi.clearAllMocks())

const open = () => {
  render(<TrashOrderButton orderId="order-1" />)
  fireEvent.click(screen.getByRole('button', { name: 'Remover ordem' }))
}

test('confirming sends the order to the trash and goes back to the list', async () => {
  vi.mocked(trashOrderAction).mockResolvedValue({ error: null })
  open()
  fireEvent.click(screen.getByRole('button', { name: 'Remover' }))
  await waitFor(() => expect(push).toHaveBeenCalledWith('/orders'))
  expect(trashOrderAction).toHaveBeenCalledWith('order-1')
})

test('cancelling leaves the order alone', () => {
  open()
  fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
  expect(trashOrderAction).not.toHaveBeenCalled()
  expect(push).not.toHaveBeenCalled()
})

test('a refusal is shown in the dialog and nothing else happens', async () => {
  vi.mocked(trashOrderAction).mockResolvedValue({ error: 'Seu acesso não permite esta ação.' })
  open()
  fireEvent.click(screen.getByRole('button', { name: 'Remover' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Seu acesso não permite esta ação.')
  expect(push).not.toHaveBeenCalled()
})

test('the dialog says the order leaves the revenue and can be restored', () => {
  open()
  expect(screen.getByText('A ordem sai da lista e do faturamento. Dá para restaurar na lixeira.')).toBeInTheDocument()
})
