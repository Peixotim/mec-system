import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { SelectMenu } from './SelectMenu'

const options = [
  { value: 'open', label: 'Aberta' },
  { value: 'inProgress', label: 'Em execução' },
]

const open = () => fireEvent.click(screen.getByRole('button', { name: /Situação/ }))

test('choosing an option reports it and closes the list', () => {
  const onChange = vi.fn()
  render(<SelectMenu label="Situação" value="open" options={options} onChange={onChange} />)
  expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  open()
  expect(screen.getByRole('option', { name: 'Aberta' })).toHaveAttribute('aria-selected', 'true')
  fireEvent.click(screen.getByRole('option', { name: 'Em execução' }))
  expect(onChange).toHaveBeenCalledWith('inProgress')
  expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
})

test('arrows move between options and escape returns to the button', () => {
  render(<SelectMenu label="Situação" value="open" options={options} onChange={() => {}} />)
  open()
  expect(screen.getByRole('option', { name: 'Aberta' })).toHaveFocus()
  fireEvent.keyDown(document.activeElement!, { key: 'ArrowDown' })
  expect(screen.getByRole('option', { name: 'Em execução' })).toHaveFocus()
  fireEvent.keyDown(document.activeElement!, { key: 'Escape' })
  expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: /Situação/ })).toHaveFocus()
})
