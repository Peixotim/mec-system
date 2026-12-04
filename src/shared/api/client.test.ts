import { afterEach, expect, test, vi } from 'vitest'
import { api } from './client'

const answer = (status: number, body?: object) => new Response(body && JSON.stringify(body), { status })

function fakeServer(handle: (path: string) => Response) {
  const calls: string[] = []
  vi.stubGlobal('fetch', async (path: string) => {
    calls.push(path)
    return handle(path)
  })
  return calls
}

afterEach(() => vi.unstubAllGlobals())

test('requests that expire together renew the session once and try again', async () => {
  let renewed = false
  const calls = fakeServer((path) => {
    if (path === '/api/auth/refresh') {
      renewed = true
      return answer(204)
    }
    return renewed ? answer(200, { ok: true }) : answer(401, { error: 'Entre de novo.' })
  })
  await expect(Promise.all([api('/orders'), api('/dashboard')])).resolves.toEqual([{ ok: true }, { ok: true }])
  expect(calls.filter((path) => path === '/api/auth/refresh')).toHaveLength(1)
})

test('a session that cannot be renewed fails with the message of the API', async () => {
  fakeServer((path) => (path === '/api/auth/refresh' ? answer(401, { error: 'x' }) : answer(401, { error: 'Entre de novo.' })))
  await expect(api('/orders')).rejects.toMatchObject({ message: 'Entre de novo.', status: 401 })
})

test('a refused sign in is not retried', async () => {
  const calls = fakeServer(() => answer(401, { error: 'Usuário ou senha incorretos.' }))
  await expect(api('/auth/staff/login', { method: 'POST', body: {} })).rejects.toMatchObject({ status: 401 })
  expect(calls).toEqual(['/api/auth/staff/login'])
})

test('without a connection or a readable answer there is still a message in Portuguese', async () => {
  vi.stubGlobal('fetch', async () => {
    throw new TypeError('offline')
  })
  await expect(api('/orders')).rejects.toMatchObject({ status: 0, message: expect.stringContaining('Sem conexão') })
  fakeServer(() => new Response('<html>', { status: 502 }))
  await expect(api('/orders')).rejects.toMatchObject({ status: 502, message: expect.stringContaining('servidor') })
})
