import { z } from 'zod'
import { roles } from '@/shared/auth/permissions'
import { accessCodeLength, generateAccessCode } from '@/shared/lib/accessCode'
import { parseMoney } from '@/shared/lib/money'
import { normalizePhone } from '@/shared/lib/phone'
import { normalizePlate } from '@/shared/lib/plate'
import { parseWhole } from '@/shared/lib/wholeNumber'

export function parsed<T>(parse: (input: string) => T | null, message: string) {
  return z.string().transform((input, context) => {
    const value = parse(input)
    if (value !== null) return value
    context.addIssue({ code: 'custom', message })
    return z.NEVER
  })
}

export function text(min: number, max: number, message: string) {
  return z.string().trim().min(min, message).max(max, `Use no máximo ${max} caracteres.`)
}

export function integer(min: number, max: number, message: string) {
  return parsed((input) => {
    const value = parseWhole(input.replace(/\s/g, ''))
    return value !== null && value >= min && value <= max ? value : null
  }, message)
}

const money = parsed(parseMoney, 'Informe um valor como 120,50.')

const accessCode = z
  .string()
  .trim()
  .default('')
  .transform((input) => input || generateAccessCode())
  .pipe(z.string().regex(new RegExp(`^\\d{${accessCodeLength}}$`), `O código de acesso tem ${accessCodeLength} números.`))

export const customerSchema = z.object({
  accessCode,
  name: text(2, 80, 'Informe o nome.'),
  phone: parsed(normalizePhone, 'Informe o celular com DDD.'),
})

export const staffSchema = z.object({
  name: text(2, 80, 'Informe o nome.'),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9.]{3,30}$/, 'Usuário: de 3 a 30 letras, números ou ponto.'),
  role: z.enum(roles, 'Escolha o papel.'),
  password: z
    .string()
    .max(100, 'Use no máximo 100 caracteres.')
    .default('')
    .refine((value) => value === '' || value.length >= 6, 'A senha precisa de 6 caracteres ou mais.'),
})

export const vehicleSchema = z.object({
  plate: parsed(normalizePlate, 'Placa inválida. Use ABC1234 ou ABC1D23.'),
  brand: text(1, 40, 'Informe a marca.'),
  model: text(1, 40, 'Informe o modelo.'),
  year: integer(1950, new Date().getFullYear() + 1, 'Informe um ano válido.'),
})

export const orderSchema = z.object({
  complaint: text(3, 1000, 'Descreva o problema relatado.'),
  mileageKm: integer(0, 3_000_000, 'Informe a quilometragem.'),
})

export const entrySchema = z.object({
  title: text(2, 80, 'Informe o serviço feito.'),
  description: text(0, 1000, ''),
})

export const itemSchema = z
  .object({
    description: text(1, 120, 'Descreva o item.'),
    kind: z.enum(['part', 'labor'], 'Escolha peça ou mão de obra.'),
    quantity: integer(1, 999, 'Quantidade de 1 a 999.'),
    unitPrice: money,
    unitCost: z.string().transform((input) => input.trim() || '0').pipe(money),
  })
  .transform(({ unitPrice, unitCost, ...item }) => ({ ...item, unitPriceCents: unitPrice, unitCostCents: unitCost }))

export type CustomerInput = z.infer<typeof customerSchema>
export type StaffInput = z.infer<typeof staffSchema>
export type VehicleInput = z.infer<typeof vehicleSchema>
export type OrderInput = z.infer<typeof orderSchema>
export type EntryInput = z.infer<typeof entrySchema>
export type ItemInput = z.infer<typeof itemSchema>
