import { DomainError } from '@/shared/data/errors'
import { initialActionState, type ActionState } from './actionState'

export const fieldsOf = (form: FormData) => Object.fromEntries(form)

// The work may return the path to open once it succeeds.
export async function attempt(work: () => Promise<string | void>): Promise<ActionState> {
  try {
    const redirectTo = await work()
    return redirectTo ? { error: null, redirectTo } : initialActionState
  } catch (error) {
    if (error instanceof DomainError) return { error: error.message }
    throw error
  }
}
