import { useSyncExternalStore } from 'react'
import { browserStorage } from '@/shared/lib/storage'

const storageKey = 'workshopCustomer'

function subscribe(listener: () => void) {
  window.addEventListener('storage', listener)
  return () => window.removeEventListener('storage', listener)
}

export const startCustomerSession = (customerId: string) => browserStorage.set(storageKey, customerId)

export const currentCustomerId = () => browserStorage.get(storageKey)

export const endCustomerSession = () => browserStorage.remove(storageKey)

// Undefined while the server renders: the customer signs in only inside this browser.
export function useCustomerId(): string | null | undefined {
  return useSyncExternalStore(subscribe, currentCustomerId, () => undefined)
}
