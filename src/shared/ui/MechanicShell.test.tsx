import { render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { MechanicShell } from './MechanicShell'

vi.mock('next/navigation', () => ({ usePathname: () => '/veiculos/abc' }))

test('a vehicle page marks Clientes as the current place in both menus', () => {
  render(
    <MechanicShell signOut={async () => {}}>
      <p>conteúdo</p>
    </MechanicShell>,
  )
  const current = screen.getAllByRole('link', { current: 'page' })
  expect(current.map((link) => link.textContent)).toEqual(['Clientes', 'Clientes'])
})

test('a new order is one tap away', () => {
  render(
    <MechanicShell signOut={async () => {}}>
      <p>conteúdo</p>
    </MechanicShell>,
  )
  expect(screen.getAllByRole('link', { name: 'Nova ordem' })[0]).toHaveAttribute('href', '/ordens/nova')
})
