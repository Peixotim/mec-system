import { expect, test } from 'vitest'
import { publicOrigin } from './publicOrigin'

test('a loopback address cannot be opened from another device', () => {
  expect(publicOrigin('localhost:3000', 'http').reachable).toBe(false)
  expect(publicOrigin('127.0.0.1:3000', 'http').reachable).toBe(false)
  expect(publicOrigin('[::1]:3000', 'http').reachable).toBe(false)
  expect(publicOrigin('192.168.0.10:3000', 'http')).toEqual({ origin: 'http://192.168.0.10:3000', reachable: true })
})
