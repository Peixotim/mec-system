'use client'

import { useCallback, useSyncExternalStore } from 'react'
import { api, ApiError } from './client'

export type Resource<T> = { data?: T; error?: ApiError }

type Entry = { snapshot: Resource<unknown>; listeners: Set<() => void>; ticket: number }

const entries = new Map<string, Entry>()
const nothing: Resource<never> = {}
const session = '/auth/me'

function entryOf(path: string) {
  let entry = entries.get(path)
  if (!entry) entries.set(path, (entry = { snapshot: {}, listeners: new Set(), ticket: 0 }))
  return entry
}

function publish(entry: Entry, snapshot: Resource<unknown>) {
  entry.snapshot = snapshot
  entry.listeners.forEach((listener) => listener())
}

async function load(path: string) {
  const entry = entryOf(path)
  const ticket = ++entry.ticket
  try {
    const data = await api<unknown>(path)
    if (ticket === entry.ticket) publish(entry, { data })
  } catch (cause) {
    if (ticket !== entry.ticket) return
    const error = cause instanceof ApiError ? cause : new ApiError('Não foi possível carregar.', 0)
    const passing = error.status === 0 || error.status >= 500
    // A passing failure keeps what is on screen; a refusal takes it away.
    publish(entry, { data: passing ? entry.snapshot.data : undefined, error })
    // The gates watch the session, so they notice when it is gone.
    if (error.status === 401 && path !== session && entries.has(session)) await load(session)
  }
}

const watched = () => [...entries].filter(([, entry]) => entry.listeners.size > 0).map(([path]) => path)

function forgetUnwatched() {
  for (const [path, entry] of entries) if (!entry.listeners.size) entries.delete(path)
}

export async function refreshResources() {
  forgetUnwatched()
  await Promise.all(watched().map(load))
}

// Whoever signs in next must never see what the last one loaded.
export function clearResources() {
  forgetUnwatched()
  for (const path of watched()) {
    publish(entryOf(path), {})
    void load(path)
  }
}

// A change made here, followed by fresh data. A refused one also refreshes: the screen may be stale.
// What was deleted is forgotten, so the screen still showing it is not sent to a 404 before it can leave.
export async function change<T = void>(path: string, options: NonNullable<Parameters<typeof api>[1]>) {
  try {
    const result = await api<T>(path, options)
    if (options.method === 'DELETE') entries.delete(path)
    return result
  } finally {
    await refreshResources()
  }
}

if (typeof window !== 'undefined') window.addEventListener('focus', () => void refreshResources())

// Loads when first watched and shares the answer between whoever asks for the same path.
export function useResource<T>(path: string | null): Resource<T> {
  const subscribe = useCallback(
    (listener: () => void) => {
      if (!path) return () => {}
      const entry = entryOf(path)
      entry.listeners.add(listener)
      if (entry.listeners.size === 1) void load(path)
      return () => {
        entry.listeners.delete(listener)
      }
    },
    [path],
  )
  const snapshot = () => (path ? entryOf(path).snapshot : nothing)
  return useSyncExternalStore(subscribe, snapshot, () => nothing) as Resource<T>
}
