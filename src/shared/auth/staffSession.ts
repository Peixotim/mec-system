'use client'

import { useSyncExternalStore } from 'react'
import { DomainError } from '@/shared/data/errors'
import type { Staff } from '@/shared/data/model'
import { readDatabase, useDatabase } from '@/shared/data/store'
import { browserStorage } from '@/shared/lib/storage'
import { can, type Permission } from './permissions'

const storageKey = 'workshopStaff'

function subscribe(listener: () => void) {
  window.addEventListener('storage', listener)
  return () => window.removeEventListener('storage', listener)
}

export const startStaffSession = (staffId: string) => browserStorage.set(storageKey, staffId)

export const endStaffSession = () => browserStorage.remove(storageKey)

// Undefined while the server renders; null when nobody is signed in.
export function useStaff(): Staff | null | undefined {
  const database = useDatabase()
  const id = useSyncExternalStore(subscribe, () => browserStorage.get(storageKey), () => undefined)
  if (!database || id === undefined) return undefined
  return database.staff.find((member) => member.id === id) ?? null
}

export function useCan(permission: Permission) {
  const staff = useStaff()
  return !!staff && can(staff.role, permission)
}

export function authorize(permission: Permission): Staff {
  const staff = readDatabase().staff.find((member) => member.id === browserStorage.get(storageKey))
  if (!staff || !can(staff.role, permission)) throw new DomainError('Seu acesso não permite esta ação.')
  return staff
}
