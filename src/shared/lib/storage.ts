// The demo lives in the visitor's browser; tests and the server have no localStorage and use memory.
const memory = new Map<string, string>()

export const browserStorage = {
  get: (key: string) => (typeof localStorage === 'undefined' ? (memory.get(key) ?? null) : localStorage.getItem(key)),
  set: (key: string, value: string) => void (typeof localStorage === 'undefined' ? memory.set(key, value) : localStorage.setItem(key, value)),
  remove: (key: string) => void (typeof localStorage === 'undefined' ? memory.delete(key) : localStorage.removeItem(key)),
}
