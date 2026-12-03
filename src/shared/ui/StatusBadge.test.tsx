import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { StatusBadge } from './StatusBadge'

test.each([
  ['open', 'Aberta'],
  ['awaitingApproval', 'Aguardando aprovação'],
  ['inProgress', 'Em execução'],
  ['finished', 'Concluída'],
] as const)('status %s reads %s', (status, label) => {
  render(<StatusBadge status={status} />)
  expect(screen.getByText(label)).toBeInTheDocument()
})
