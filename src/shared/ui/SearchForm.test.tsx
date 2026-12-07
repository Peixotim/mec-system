import { act, fireEvent, render, screen } from '@testing-library/react'
import type { ComponentProps } from 'react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { SearchForm } from './SearchForm'

const replace = vi.fn()
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace }) }))
// The real one needs the app router; here only the form element matters.
vi.mock('next/form', () => ({ default: (props: ComponentProps<'form'> & { action: string }) => <form {...props} /> }))

beforeEach(() => {
  vi.useFakeTimers()
  replace.mockReset()
})
afterEach(() => vi.useRealTimers())

const field = () => screen.getByRole('searchbox', { name: 'Nome' })
const type = (value: string) => fireEvent.input(field(), { target: { value } })
const pause = (ms = 300) => act(() => vi.advanceTimersByTime(ms))

test('searches by itself once there are three characters and the typing pauses', () => {
  render(<SearchForm action="/customers" label="Nome" />)

  type('an')
  pause()
  expect(replace).not.toHaveBeenCalled()

  type('ana')
  pause(299)
  type('anab')
  pause(299)
  expect(replace).not.toHaveBeenCalled()
  pause(1)

  expect(replace).toHaveBeenCalledTimes(1)
  expect(replace).toHaveBeenCalledWith('/customers?search=anab', { scroll: false })
})

test('emptying the field brings the whole list back', () => {
  render(<SearchForm action="/customers" label="Nome" defaultValue="ana" />)

  type('')
  pause()

  expect(replace).toHaveBeenCalledWith('/customers', { scroll: false })
})

test('keeps the filters of the screen in the address', () => {
  render(<SearchForm action="/orders" label="Nome" hidden={{ status: 'open', view: undefined }} />)

  type('ana maria')
  pause()

  expect(replace).toHaveBeenCalledWith('/orders?status=open&search=ana+maria', { scroll: false })
})

test('a field that leads to another screen waits for the send button', () => {
  render(<SearchForm action="/orders" label="Nome" live={false} />)

  type('ana')
  pause()

  expect(replace).not.toHaveBeenCalled()
})

test('sending by hand drops the search still waiting', () => {
  render(<SearchForm action="/customers" label="Nome" />)

  type('ana')
  fireEvent.submit(screen.getByRole('search'))
  pause()

  expect(replace).not.toHaveBeenCalled()
})

test('a filter chosen while a search waits is not undone by it', () => {
  const { rerender } = render(<SearchForm action="/orders" label="Nome" hidden={{ status: 'open' }} />)

  type('ana')
  rerender(<SearchForm action="/orders" label="Nome" hidden={{ status: 'finished' }} />)
  pause()

  expect(replace).not.toHaveBeenCalled()
})

test('follows the address when going back, but never overwrites what is being typed', () => {
  const { rerender } = render(<SearchForm action="/customers" label="Nome" defaultValue="ana" />)

  rerender(<SearchForm action="/customers" label="Nome" defaultValue="bruno" />)
  expect(field()).toHaveValue('bruno')

  field().focus()
  type('carla')
  rerender(<SearchForm action="/customers" label="Nome" defaultValue="car" />)
  expect(field()).toHaveValue('carla')
})
