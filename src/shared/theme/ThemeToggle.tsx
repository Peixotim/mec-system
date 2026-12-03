'use client'

import { Moon, Sun } from 'lucide-react'
import { useSyncExternalStore } from 'react'
import { readTheme, subscribeTheme, toggleTheme, type Theme } from './theme'

const serverTheme = (): Theme => 'light'

export function ThemeToggle({ className = 'grid size-11 place-items-center', showLabel = false }: { className?: string; showLabel?: boolean }) {
  const theme = useSyncExternalStore(subscribeTheme, readTheme, serverTheme)
  const Icon = theme === 'dark' ? Sun : Moon
  const label = theme === 'dark' ? 'Tema claro' : 'Tema escuro'

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={showLabel ? undefined : `Usar ${label.toLowerCase()}`}
      className={`press rounded-md text-muted hover:bg-subtle hover:text-fg ${className}`}
    >
      <Icon size={showLabel ? 16 : 20} aria-hidden />
      {showLabel && label}
    </button>
  )
}
