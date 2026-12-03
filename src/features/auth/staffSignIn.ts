import { startStaffSession } from '@/shared/auth/staffSession'
import { authenticate } from '@/shared/data/staff'
import { readDatabase } from '@/shared/data/store'
import type { ActionState } from '@/shared/lib/actionState'

export async function signInStaff(_state: ActionState, form: FormData): Promise<ActionState> {
  const staffId = await authenticate(readDatabase(), String(form.get('user') ?? ''), String(form.get('password') ?? ''))
  if (!staffId) return { error: 'Usuário ou senha não conferem.' }
  startStaffSession(staffId)
  return { error: null, redirectTo: '/dashboard' }
}
