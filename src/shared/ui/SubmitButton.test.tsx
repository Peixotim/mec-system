import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { SubmitButton } from './SubmitButton'

test('a waiting button is busy, disabled and says what it is doing', () => {
  render(<SubmitButton pending label="Entrar" pendingLabel="Entrando" />)
  const button = screen.getByRole('button', { name: 'Entrando' })
  expect(button).toBeDisabled()
  expect(button).toHaveAttribute('aria-busy', 'true')
})

test('an idle button submits with its label', () => {
  render(<SubmitButton pending={false} label="Entrar" pendingLabel="Entrando" />)
  const button = screen.getByRole('button', { name: 'Entrar' })
  expect(button).toHaveAttribute('type', 'submit')
  expect(button).toBeEnabled()
})
