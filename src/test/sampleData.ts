import { beforeEach } from 'vitest'
import type { Role } from '@/shared/auth/permissions'
import { startStaffSession } from '@/shared/auth/staffSession'
import { readDatabase, resetDatabase } from '@/shared/data/store'

export const signInAs = (role: Role) => startStaffSession(readDatabase().staff.find((member) => member.role === role)!.id)

export function withSampleData() {
  beforeEach(async () => {
    await resetDatabase()
    signInAs('owner')
  })
}
