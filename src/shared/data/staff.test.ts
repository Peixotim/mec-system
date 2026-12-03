import { expect, test } from 'vitest'
import { withSampleData } from '@/test/sampleData'
import { DomainError } from './errors'
import { authenticate, removeStaff, saveStaff } from './staff'
import { readDatabase } from './store'

withSampleData()

const byUsername = (username: string) => readDatabase().staff.find((member) => member.username === username)!
const newcomer = { name: 'João', username: 'joao', role: 'mechanic' as const, password: 'segredo1' }

test('the sample owner signs in only with the right password', async () => {
  expect(await authenticate(readDatabase(), ' Dono ', 'nippon123')).toBe(byUsername('dono').id)
  expect(await authenticate(readDatabase(), 'dono', 'errada')).toBeNull()
  expect(await authenticate(readDatabase(), 'ninguem', 'nippon123')).toBeNull()
})

test('a new access signs in and the password is never stored as typed', async () => {
  await saveStaff(newcomer)
  expect(await authenticate(readDatabase(), 'joao', 'segredo1')).toBe(byUsername('joao').id)
  expect(JSON.stringify(readDatabase())).not.toContain('segredo1')
})

test('editing without a password keeps the old one', async () => {
  await saveStaff(newcomer)
  await saveStaff({ ...newcomer, name: 'João Pedro', password: '' }, byUsername('joao').id)
  expect(await authenticate(readDatabase(), 'joao', 'segredo1')).not.toBeNull()
})

test('a username is unique and a new access needs a password', async () => {
  await expect(saveStaff({ ...newcomer, username: 'dono' })).rejects.toBeInstanceOf(DomainError)
  await expect(saveStaff({ ...newcomer, password: '' })).rejects.toBeInstanceOf(DomainError)
})

test('the shop never loses its last owner nor lets someone remove themselves', async () => {
  const owner = byUsername('dono')
  const mechanic = byUsername('mecanico')
  await expect(removeStaff(owner.id, mechanic.id)).rejects.toBeInstanceOf(DomainError)
  await expect(saveStaff({ name: owner.name, username: 'dono', role: 'finance', password: '' }, owner.id)).rejects.toBeInstanceOf(DomainError)
  await expect(removeStaff(mechanic.id, mechanic.id)).rejects.toBeInstanceOf(DomainError)
  await removeStaff(mechanic.id, owner.id)
  expect(byUsername('mecanico')).toBeUndefined()
})
