'use client'

import { api } from '@/shared/api/client'
import { clearResources, useResource } from '@/shared/api/resource'
import type { Staff } from '@/shared/data/model'
import { can, type Permission } from './permissions'

export type Me = ({ kind: 'staff' } & Staff) | { kind: 'customer'; id: string; name: string }

export const useMe = () => useResource<Me>('/auth/me')

// Undefined while unknown; null when whoever is there is not of this kind.
function useSignedIn<K extends Me['kind']>(kind: K) {
  const { data, error } = useMe()
  if (data) return data.kind === kind ? (data as Extract<Me, { kind: K }>) : null
  return error?.status === 401 ? null : undefined
}

export const useStaff = () => useSignedIn('staff')

export const useCustomer = () => useSignedIn('customer')

// Only decides what to show: the API checks every request again.
export function useCan(permission: Permission) {
  const staff = useStaff()
  return !!staff && can(staff.role, permission)
}

export async function signIn(path: '/auth/staff/login' | '/auth/customer/login', credentials: object) {
  await api(path, { method: 'POST', body: credentials })
  clearResources()
}

export async function signOut() {
  // Leaving the screen matters more than the answer: the session also expires by itself.
  await api('/auth/logout', { method: 'POST' }).catch(() => {})
  clearResources()
}
