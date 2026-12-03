import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { CodeInput } from './CodeInput'

test('only six digits are kept, also when pasted with separators', () => {
  render(<CodeInput label="Código de acesso" name="accessCode" refusals={0} />)
  const input = screen.getByLabelText<HTMLInputElement>('Código de acesso')
  fireEvent.change(input, { target: { value: '12a 34-5678' } })
  expect(input.value).toBe('123456')
})

test('the customer can reveal the digits to check them', () => {
  const { container } = render(<CodeInput label="Código de acesso" name="accessCode" refusals={0} />)
  fireEvent.change(screen.getByLabelText('Código de acesso'), { target: { value: '482913' } })
  expect(container).not.toHaveTextContent('482913')
  fireEvent.click(screen.getByRole('button', { name: 'Mostrar código' }))
  expect(container).toHaveTextContent('482913')
})
