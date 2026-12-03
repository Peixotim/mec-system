'use client'
import { useSyncExternalStore } from 'react'
import type { Database } from './model'
import { clearPhotos } from './photos'
import { seedDatabase } from './seed'

// Change the suffix when the stored shape changes, so old demo data is replaced.
const storageKey = 'workshopDatabaseV2'

// The demo keeps everything in the visitor's browser; tests and browsers without storage fall back to memory.
const memory = new Map<string, string>()
const storage = {
  get: (key: string) =>
    typeof localStorage === 'undefined'
      ? (memory.get(key) ?? null)
      : localStorage.getItem(key),
  set: (key: string, value: string) =>
    typeof localStorage === 'undefined'
      ? memory.set(key, value)
      : localStorage.setItem(key, value),
  remove: (key: string) =>
    typeof localStorage === 'undefined'
      ? memory.delete(key)
      : localStorage.removeItem(key),
}

let cached: Database | null = null
const listeners = new Set<() => void>()

function load(): Database {
  const raw = storage.get(storageKey)
  const database = raw ? (JSON.parse(raw) as Database) : seedDatabase()
  if (!raw) storage.set(storageKey, JSON.stringify(database))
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
  storage.set(storageKey, JSON.stringify(database))
  cached = database
  notify()
  return result
}

export async function resetDatabase() {
  storage.remove(storageKey)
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
