'use client'

import type { LucideIcon } from 'lucide-react'
import { useState, type InputHTMLAttributes } from 'react'
import { TextField } from './TextField'

type PasswordFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & { label: string; name: string; icon?: LucideIcon }

export function PasswordField(props: PasswordFieldProps) {
  const [visible, setVisible] = useState(false)

  return (
    <TextField
      {...props}
      type={visible ? 'text' : 'password'}
      trailing={
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}
          className="press grid size-11 place-items-center rounded-md text-muted hover:bg-subtle hover:text-fg"
        >
          <svg data-open={visible} viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden className="eye">
            <path d="M2 12C7 18.5 17 18.5 22 12" />
            <path className="eyeLid" d="M2 12C7 5.5 17 5.5 22 12" />
            <circle className="eyeIris" cx="12" cy="12" r="3" />
            <path className="eyeSlash" pathLength={1} d="M5 19L19 5" />
          </svg>
        </button>
      }
    />
  )
}
