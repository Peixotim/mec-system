import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'
import { LoadError } from '@/shared/ui/LoadError'
import { refreshResources, type Resource } from './resource'

// What to show while a screen still lacks its data; null once everything has arrived.
export function pending(skeleton: ReactNode, ...resources: Resource<unknown>[]): ReactNode {
  const failed = resources.find((resource) => resource.error && resource.data === undefined)?.error
  if (failed?.status === 404) notFound()
  // With a 401 the gate is already on its way to the sign in screen.
  if (failed && failed.status !== 401) return <LoadError message={failed.message} retry={() => void refreshResources()} />
  return resources.some((resource) => resource.data === undefined) ? skeleton : null
}
