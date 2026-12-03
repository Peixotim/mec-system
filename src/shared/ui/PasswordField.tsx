'use client'

import type { LucideIcon } from 'lucide-react'
import { useState, type InputHTMLAttributes } from 'react'
import { RevealButton } from './RevealButton'
import { TextField } from './TextField'

type PasswordFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & { label: string; name: string; icon?: LucideIcon; hint?: string }

export function PasswordField(props: PasswordFieldProps) {
  const [visible, setVisible] = useState(false)

  return <TextField {...props} type={visible ? 'text' : 'password'} trailing={<RevealButton visible={visible} subject="senha" onToggle={() => setVisible(!visible)} />} />
}
