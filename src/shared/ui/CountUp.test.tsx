import { render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { CountUp } from './CountUp'

const matchMedia = window.matchMedia

afterEach(() => {
  window.matchMedia = matchMedia
})

test('readers get the final value while the number climbs', () => {
  render(<CountUp value={88000} kind="money" />)
  expect(screen.getByText('R$ 880,00')).toHaveClass('sr-only')
})

test('with reduced motion the number is already final', () => {
  window.matchMedia = (query) => ({ matches: true, media: query }) as MediaQueryList
  const { container } = render(<CountUp value={0.42} kind="percent" />)
  expect(container.querySelector('[aria-hidden]')).toHaveTextContent('42%')
})
