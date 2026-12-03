'use client'
import { useSyncExternalStore } from 'react'
import { browserStorage } from '@/shared/lib/storage'
import type { Database } from './model'
import { clearPhotos } from './photos'
import { seedDatabase } from './seed'

// Change the suffix when the stored shape changes, so old demo data is replaced.
const storageKey = 'workshopDatabaseV3'

let cached: Database | null = null
const listeners = new Set<() => void>()

function load(): Database {
  const raw = browserStorage.get(storageKey)
  const database = raw ? (JSON.parse(raw) as Database) : seedDatabase()
  if (!raw) browserStorage.set(storageKey, JSON.stringify(database))
  cached = database
  return database
}

function notify() {
  listeners.forEach((listener) => listener())
}

export function readDatabase(): Database {
  return cached ?? load()
}

export async function updateDatabase<T>(
  change: (database: Database) => T,
): Promise<T> {
  const database = structuredClone(readDatabase())
  const result = change(database)
  browserStorage.set(storageKey, JSON.stringify(database))
  cached = database
  notify()
  return result
}

export async function resetDatabase() {
  browserStorage.remove(storageKey)
  cached = null
  await clearPhotos()
  notify()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  const fromOtherTab = (event: StorageEvent) => {
    if (event.key !== storageKey && event.key !== null) return
    cached = null
    listener()
  }
  window.addEventListener('storage', fromOtherTab)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', fromOtherTab)
  }
}

// Null while the server renders: the data only exists in the browser.
export function useDatabase(): Database | null {
  return useSyncExternalStore(subscribe, readDatabase, () => null)
}
