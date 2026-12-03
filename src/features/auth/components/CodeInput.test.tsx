import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { CodeInput } from './CodeInput'

test('only six digits are kept, also when pasted with separators', () => {
  render(<CodeInput label="Código de acesso" name="accessCode" refusals={0} />)
  const input = screen.getByLabelText<HTMLInputElement>('Código de acesso')
  fireEvent.change(input, { target: { value: '12a 34-5678' } })
  expect(input.value).toBe('123456')
})
