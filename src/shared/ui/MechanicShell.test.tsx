import { render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import type { Role } from '@/shared/auth/permissions'
import { MechanicShell } from './MechanicShell'

vi.mock('next/navigation', () => ({ usePathname: () => '/vehicles/abc' }))

const renderAs = (role: Role) =>
  render(
    <MechanicShell staff={{ name: 'Ana', role }} signOut={() => {}}>
      <p>conteúdo</p>
    </MechanicShell>,
  )

test('a vehicle page marks Clientes as the current place in both menus', () => {
  renderAs('owner')
  const current = screen.getAllByRole('link', { current: 'page' })
  expect(current.map((link) => link.textContent)).toEqual(['Clientes', 'Clientes'])
})

test('the inspections are in the menu of the whole team', () => {
  renderAs('finance')
  expect(screen.getAllByRole('link', { name: 'Vistorias' })[0]).toHaveAttribute('href', '/inspections')
})

test('a new order is one tap away', () => {
  renderAs('mechanic')
  expect(screen.getAllByRole('link', { name: 'Nova ordem' })[0]).toHaveAttribute('href', '/orders/new')
})

test('only the owner reaches the team and finance opens no order', () => {
  renderAs('finance')
  expect(screen.queryByRole('link', { name: 'Equipe' })).not.toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Nova ordem' })).not.toBeInTheDocument()
})

test('the owner sees the team', () => {
  renderAs('owner')
  expect(screen.getAllByRole('link', { name: 'Equipe' })[0]).toHaveAttribute('href', '/team')
})
