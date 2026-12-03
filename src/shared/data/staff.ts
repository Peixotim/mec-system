import { hashPassword, newSalt } from '@/shared/auth/password'
import { DomainError } from './errors'
import type { Database, Staff } from './model'
import type { StaffInput } from './schemas'
import { updateDatabase } from './store'

export async function authenticate(database: Database, username: string, password: string): Promise<string | null> {
  const member = database.staff.find((candidate) => candidate.username === username.trim().toLowerCase())
  if (!member) return null
  return (await hashPassword(password, member.salt)) === member.passwordHash ? member.id : null
}

function findStaff(database: Database, id: string): Staff {
  const member = database.staff.find((candidate) => candidate.id === id)
  if (!member) throw new DomainError('Acesso não encontrado.')
  return member
}

function assertAnotherOwner(database: Database, id: string) {
  if (!database.staff.some((member) => member.id !== id && member.role === 'owner')) {
    throw new DomainError('A oficina precisa de pelo menos um dono.')
  }
}

export async function saveStaff({ password, ...profile }: StaffInput, id?: string): Promise<void> {
  if (!id && !password) throw new DomainError('Crie uma senha de 6 caracteres ou mais.')
  const salt = newSalt()
  const credentials = password ? { salt, passwordHash: await hashPassword(password, salt) } : null
  return updateDatabase((database) => {
    if (database.staff.some((member) => member.id !== id && member.username === profile.username)) {
      throw new DomainError('Já existe um acesso com este usuário.')
    }
    if (!id) {
      database.staff.push({ ...profile, ...credentials!, id: crypto.randomUUID(), createdAt: new Date().toISOString() })
      return
    }
    const member = findStaff(database, id)
    if (member.role === 'owner' && profile.role !== 'owner') assertAnotherOwner(database, id)
    Object.assign(member, profile, credentials)
  })
}

export function removeStaff(id: string, actingId: string): Promise<void> {
  return updateDatabase((database) => {
    if (id === actingId) throw new DomainError('Você não pode remover o próprio acesso.')
    if (findStaff(database, id).role === 'owner') assertAnotherOwner(database, id)
    database.staff = database.staff.filter((member) => member.id !== id)
  })
}
