'use client'

import { Moon, Sun } from 'lucide-react'
import { useSyncExternalStore } from 'react'
import { readTheme, subscribeTheme, toggleTheme, type Theme } from './theme'

const serverTheme = (): Theme => 'light'

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribeTheme, readTheme, serverTheme)
  const Icon = theme === 'dark' ? Sun : Moon

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === 'dark' ? 'Usar tema claro' : 'Usar tema escuro'}
      className="press grid size-11 place-items-center rounded-md text-muted hover:bg-subtle hover:text-fg"
    >
      <Icon size={20} aria-hidden />
    </button>
  )
}
