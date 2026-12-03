import { revalidatePath } from 'next/cache'
import type { z } from 'zod'
import { DomainError } from '@/shared/data/errors'
import { initialActionState, type ActionState } from './actionState'

export function parseForm<T>(schema: z.ZodType<T>, form: FormData): T {
  const result = schema.safeParse(Object.fromEntries(form))
  if (!result.success) throw new DomainError(result.error.issues[0].message)
  return result.data
}

export async function attempt(work: () => Promise<void>): Promise<ActionState> {
  try {
    await work()
  } catch (error) {
    if (error instanceof DomainError) return { error: error.message }
    throw error
  }
  revalidatePath('/', 'layout')
  return initialActionState
}
