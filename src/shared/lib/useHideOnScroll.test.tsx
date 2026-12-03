import { act, renderHook } from '@testing-library/react'
import { expect, test } from 'vitest'
import { useHideOnScroll } from './useHideOnScroll'

function scrollTo(y: number) {
  act(() => {
    window.scrollY = y
    window.dispatchEvent(new Event('scroll'))
  })
}

test('the bar hides while scrolling down and comes back when scrolling up', () => {
  const { result } = renderHook(() => useHideOnScroll())
  expect(result.current).toBe(false)
  scrollTo(400)
  expect(result.current).toBe(true)
  scrollTo(300)
  expect(result.current).toBe(false)
})

test('the bar stays near the top of the page', () => {
  const { result } = renderHook(() => useHideOnScroll())
  scrollTo(40)
  expect(result.current).toBe(false)
})
