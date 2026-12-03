'use client'

import { Check, ChevronDown, type LucideIcon } from 'lucide-react'
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { fieldClasses } from './fieldClasses'

export type SelectOption<T extends string> = { value: T; label: string; icon?: LucideIcon; chip?: string }

type SelectMenuProps<T extends string> = { label: string; value: T; options: SelectOption<T>[]; onChange: (value: T) => void; disabled?: boolean }

function Chip<T extends string>({ icon: Icon, chip }: SelectOption<T>) {
  if (!Icon) return null
  return (
    <span aria-hidden className={`grid size-8 shrink-0 place-items-center rounded-sm ${chip ?? 'bg-subtle text-muted'}`}>
      <Icon size={16} />
    </span>
  )
}

export function SelectMenu<T extends string>({ label, value, options, onChange, disabled }: SelectMenuProps<T>) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const id = useId()
  const selected = options.find((option) => option.value === value) ?? options[0]

  useEffect(() => {
    if (!open) return
    root.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.focus()
    const closeOutside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    return () => document.removeEventListener('pointerdown', closeOutside)
  }, [open])

  function close() {
    setOpen(false)
    trigger.current?.focus()
  }

  function navigate(event: KeyboardEvent<HTMLUListElement>) {
    if (event.key === 'Tab') return setOpen(false)
    if (event.key === 'Escape') {
      event.preventDefault()
      return close()
    }
    const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[role="option"]'))
    const current = items.indexOf(document.activeElement as HTMLElement)
    const next = { ArrowDown: current + 1, ArrowUp: current - 1, Home: 0, End: items.length - 1 }[event.key]
    if (next === undefined) return
    event.preventDefault()
    items[(next + items.length) % items.length].focus()
  }

  return (
    <div ref={root} className="relative grid gap-2">
      <span id={`${id}label`} className="kicker">
        {label}
      </span>
      <button
        ref={trigger}
        id={`${id}button`}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby={`${id}label ${id}button`}
        onClick={() => setOpen(!open)}
        className={`press group/select flex items-center gap-3 text-left ${fieldClasses} pl-3`}
      >
        <Chip {...selected} />
        <span className="min-w-0 flex-1 truncate">{selected.label}</span>
        <ChevronDown size={18} aria-hidden className="shrink-0 text-muted transition-transform duration-300 group-aria-expanded/select:rotate-180" />
      </button>
      {open && (
        <ul
          role="listbox"
          aria-labelledby={`${id}label`}
          onKeyDown={navigate}
          className="absolute inset-x-0 top-full z-20 mt-2 grid origin-top animate-swap gap-1 rounded-lg border border-line bg-surface p-1.5 shadow-lift"
        >
          {options.map((option) => (
            <li key={option.value} role="presentation">
              <button
                type="button"
                role="option"
                aria-selected={option.value === value}
                tabIndex={-1}
                onClick={() => {
                  close()
                  if (option.value !== value) onChange(option.value)
                }}
                className="press flex min-h-12 w-full items-center gap-3 rounded-md px-2 text-left font-semibold hover:bg-subtle focus-visible:bg-subtle aria-selected:bg-subtle aria-selected:font-bold"
              >
                <Chip {...option} />
                <span className="min-w-0 flex-1">{option.label}</span>
                {option.value === value && <Check size={18} aria-hidden className="shrink-0 text-link" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
