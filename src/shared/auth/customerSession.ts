import { useSyncExternalStore } from 'react'

const storageKey = 'workshopCustomer'

function subscribe(listener: () => void) {
  window.addEventListener('storage', listener)
  return () => window.removeEventListener('storage', listener)
}

export const startCustomerSession = (customerId: string) => localStorage.setItem(storageKey, customerId)

export const endCustomerSession = () => localStorage.removeItem(storageKey)

// Undefined while the server renders: the customer signs in only inside this browser.
export function useCustomerId(): string | null | undefined {
  return useSyncExternalStore(subscribe, () => localStorage.getItem(storageKey), () => undefined)
}
