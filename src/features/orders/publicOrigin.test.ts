import { expect, test } from 'vitest'
import { publicOrigin } from './publicOrigin'

test('a loopback address cannot be opened from another device', () => {
  expect(publicOrigin('localhost:3000', 'http').reachable).toBe(false)
  expect(publicOrigin('127.0.0.1:3000', 'http').reachable).toBe(false)
  expect(publicOrigin('[::1]:3000', 'http').reachable).toBe(false)
  expect(publicOrigin('192.168.0.10:3000', 'http')).toEqual({ origin: 'http://192.168.0.10:3000', reachable: true })
})

test('the official address wins, so a sticker never carries www or a local address', () => {
  expect(publicOrigin('www.exemplo.com.br', 'https', 'https://exemplo.com.br/')).toEqual({ origin: 'https://exemplo.com.br', reachable: true })
  expect(publicOrigin('192.168.0.10:3000', 'http', '').origin).toBe('http://192.168.0.10:3000')
})
