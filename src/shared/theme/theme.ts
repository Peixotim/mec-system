export type Theme = 'light' | 'dark'

export const themeStorageKey = 'workshopTheme'

const darkSchemeQuery = '(prefers-color-scheme: dark)'
const listeners = new Set<() => void>()

function isTheme(value: unknown): value is Theme {
  return value === 'light' || value === 'dark'
}

export function resolveTheme(stored: string | null, prefersDark: boolean): Theme {
  if (isTheme(stored)) return stored
  return prefersDark ? 'dark' : 'light'
}

export const themeInitScript = `try{var t=localStorage.getItem(${JSON.stringify(themeStorageKey)});if(t==="light"||t==="dark")document.querySelector('meta[name="color-scheme"]').content=t}catch(e){}`

function colorSchemeMeta() {
  return document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]')
}

export function readTheme(): Theme {
  return resolveTheme(colorSchemeMeta()?.content ?? null, window.matchMedia(darkSchemeQuery).matches)
}

export function toggleTheme(): void {
  const target: Theme = readTheme() === 'dark' ? 'light' : 'dark'
  const followsSystem = target === resolveTheme(null, window.matchMedia(darkSchemeQuery).matches)
  const meta = colorSchemeMeta()
  if (meta) meta.content = followsSystem ? 'light dark' : target
  try {
    if (followsSystem) localStorage.removeItem(themeStorageKey)
    else localStorage.setItem(themeStorageKey, target)
  } catch {
    // Blocked storage: the choice lasts for this page only.
  }
  listeners.forEach((listener) => listener())
}

export function subscribeTheme(listener: () => void): () => void {
  const media = window.matchMedia(darkSchemeQuery)
  listeners.add(listener)
  media.addEventListener('change', listener)
  return () => {
    listeners.delete(listener)
    media.removeEventListener('change', listener)
  }
}
