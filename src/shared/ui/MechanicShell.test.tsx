import { render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import type { Role } from '@/shared/auth/permissions'
import { MechanicShell } from './MechanicShell'

vi.mock('next/navigation', () => ({ usePathname: () => '/veiculos/abc' }))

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

test('a new order is one tap away', () => {
  renderAs('mechanic')
  expect(screen.getAllByRole('link', { name: 'Nova ordem' })[0]).toHaveAttribute('href', '/ordens/nova')
})

test('only the owner reaches the team and finance opens no order', () => {
  renderAs('finance')
  expect(screen.queryByRole('link', { name: 'Equipe' })).not.toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Nova ordem' })).not.toBeInTheDocument()
})

test('the owner sees the team', () => {
  renderAs('owner')
  expect(screen.getAllByRole('link', { name: 'Equipe' })[0]).toHaveAttribute('href', '/equipe')
})
