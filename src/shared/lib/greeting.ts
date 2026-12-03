import { useSyncExternalStore } from 'react'

export function greeting(hour: number) {
  if (hour >= 5 && hour < 12) return 'Bom dia'
  if (hour >= 12 && hour < 18) return 'Boa tarde'
  return 'Boa noite'
}

const noUpdates = () => () => {}

// The hour only exists in the browser; the server sends a neutral greeting.
export function useGreeting() {
  return useSyncExternalStore(noUpdates, () => greeting(new Date().getHours()), () => 'Olá')
}
