import type { z } from 'zod'
import { DomainError } from '@/shared/data/errors'
import { initialActionState, type ActionState } from './actionState'

export function parseForm<T>(schema: z.ZodType<T>, form: FormData): T {
  const result = schema.safeParse(Object.fromEntries(form))
  if (!result.success) throw new DomainError(result.error.issues[0].message)
  return result.data
}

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
