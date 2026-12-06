import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, expect, test, vi } from 'vitest'
import { api } from './client'
import { change, useResource } from './resource'

vi.mock('./client', async (importOriginal) => ({ ...(await importOriginal<typeof import('./client')>()), api: vi.fn() }))

const path = '/orders/order-1'

beforeEach(() => vi.mocked(api).mockReset())

test('a path just deleted is not fetched again by the screen still showing it', async () => {
  vi.mocked(api).mockResolvedValue({ id: 'order-1' })
  const { result } = renderHook(() => useResource(path))
  await waitFor(() => expect(result.current.data).toEqual({ id: 'order-1' }))
  vi.mocked(api).mockClear()

  await act(() => change(path, { method: 'DELETE' }))

  expect(vi.mocked(api).mock.calls).toEqual([[path, { method: 'DELETE' }]])
})

test('a path that was only changed is fetched again', async () => {
  vi.mocked(api).mockResolvedValue({ id: 'order-1' })
  const { result } = renderHook(() => useResource(path))
  await waitFor(() => expect(result.current.data).toBeDefined())
  vi.mocked(api).mockClear()

  await act(() => change(path, { method: 'PATCH', body: {} }))

  expect(vi.mocked(api).mock.calls.map(([called]) => called)).toEqual([path, path])
})
