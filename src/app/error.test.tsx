import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import AppError from './error'

test('a failed client screen says what to do next and retries', () => {
  const retry = vi.fn()
  render(<AppError retry={retry} />)
  fireEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }))
  expect(retry).toHaveBeenCalled()
})
