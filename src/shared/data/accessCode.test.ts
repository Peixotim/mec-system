import { expect, test } from 'vitest'
import { customerSchema } from './schemas'

const base = { name: 'Ana', phone: '31988887777' }

test('a blank access code is drawn at random with six digits', () => {
  expect(customerSchema.parse(base).accessCode).toMatch(/^\d{6}$/)
  expect(customerSchema.parse({ ...base, accessCode: '  ' }).accessCode).toMatch(/^\d{6}$/)
})

test('a chosen access code is kept and anything else is refused', () => {
  expect(customerSchema.parse({ ...base, accessCode: '004217' }).accessCode).toBe('004217')
  for (const accessCode of ['12345', '1234567', '12a456']) {
    expect(customerSchema.safeParse({ ...base, accessCode }).error?.issues[0].message).toBe('O código de acesso tem 6 números.')
  }
})
