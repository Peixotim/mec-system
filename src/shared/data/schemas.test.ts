import { expect, test } from 'vitest'
import { customerSchema, itemSchema, orderSchema, vehicleSchema } from './schemas'

test('form strings are normalized', () => {
  expect(customerSchema.parse({ name: ' Ana ', phone: '(31) 98888-7777', accessCode: ' 123456 ' })).toEqual({ name: 'Ana', phone: '31988887777', accessCode: '123456' })
  expect(vehicleSchema.parse({ plate: 'abc-1d23', brand: 'VW', model: 'Gol', year: '2015' }).plate).toBe('ABC1D23')
  expect(orderSchema.parse({ complaint: 'Freio', mileageKm: '45.000' }).mileageKm).toBe(45000)
  expect(itemSchema.parse({ description: 'Óleo', kind: 'part', quantity: '2', unitPrice: '45,50', unitCost: '' })).toEqual({
    description: 'Óleo', kind: 'part', quantity: 2, unitPriceCents: 4550, unitCostCents: 0,
  })
})

test('garbage is refused instead of becoming zero', () => {
  expect(orderSchema.safeParse({ complaint: 'Freio', mileageKm: '' }).success).toBe(false)
  expect(itemSchema.safeParse({ description: 'x', kind: 'part', quantity: '1', unitPrice: 'abc', unitCost: '' }).success).toBe(false)
  expect(itemSchema.safeParse({ description: 'x', kind: 'part', quantity: '0', unitPrice: '1', unitCost: '' }).success).toBe(false)
})

test('a decimal typed where a whole number goes is refused', () => {
  expect(itemSchema.safeParse({ description: 'Óleo', kind: 'part', quantity: '1.5', unitPrice: '40', unitCost: '' }).success).toBe(false)
  expect(orderSchema.safeParse({ complaint: 'Freio', mileageKm: '45.5' }).success).toBe(false)
})
