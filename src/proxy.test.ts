import { NextRequest } from 'next/server'
import { afterEach, expect, test, vi } from 'vitest'
import { proxy } from './proxy'

const forged = { 'x-proxy-secret': 'guess', 'x-visitor-ip': '6.6.6.6', 'x-real-ip': '203.0.113.9' }
const send = () => proxy(new NextRequest('https://site.test/api/orders?search=gol', { headers: forged }))
const forwarded = (response: Response, name: string) => response.headers.get(`x-middleware-request-${name}`)

afterEach(() => vi.unstubAllEnvs())

test('calls go to the API with the visitor named by the site', () => {
  vi.stubEnv('API_URL', 'https://api.test')
  vi.stubEnv('PROXY_SECRET', 'shared')
  const response = send()
  expect(response.headers.get('x-middleware-rewrite')).toBe('https://api.test/api/orders?search=gol')
  expect(forwarded(response, 'x-proxy-secret')).toBe('shared')
  expect(forwarded(response, 'x-visitor-ip')).toBe('203.0.113.9')
})

test('without a secret, what the visitor claims about themselves is dropped', () => {
  vi.stubEnv('API_URL', 'https://api.test')
  vi.stubEnv('PROXY_SECRET', '')
  const response = send()
  expect(forwarded(response, 'x-proxy-secret')).toBeNull()
  expect(forwarded(response, 'x-visitor-ip')).toBeNull()
})

test('a published site without the address of the API says so', async () => {
  vi.stubEnv('API_URL', '')
  vi.stubEnv('NODE_ENV', 'production')
  const response = send()
  expect(response.status).toBe(503)
  expect(await response.json()).toHaveProperty('error')
})
