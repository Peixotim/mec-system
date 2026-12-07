'use client'

import { ArrowRight, Search } from 'lucide-react'
import Form from 'next/form'
import { useRouter } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { fieldClasses } from './fieldClasses'

type SearchFormProps = { action: string; name?: string; label: string; defaultValue?: string; hidden?: Record<string, string | undefined>; live?: boolean }

// Fewer characters match almost everything; Enter still searches them.
const minimumLength = 3
const typingPauseMs = 300

export function SearchForm({ action, name = 'search', label, defaultValue, hidden = {}, live = true }: SearchFormProps) {
  const router = useRouter()
  const input = useRef<HTMLInputElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const kept = Object.entries(hidden).filter((entry): entry is [string, string] => Boolean(entry[1]))
  const keptQuery = new URLSearchParams(kept).toString()

  // A search still waiting carries the filters it was typed under, so a change of filter drops it.
  useEffect(() => () => clearTimeout(timer.current), [keptQuery])

  // The field stays mounted while the address changes; going back must show what was searched.
  useEffect(() => {
    if (input.current && document.activeElement !== input.current) input.current.value = defaultValue ?? ''
  }, [defaultValue])

  function searchSoon(typed: string) {
    clearTimeout(timer.current)
    const value = typed.trim()
    if (!live || (value && value.length < minimumLength)) return
    timer.current = setTimeout(() => {
      const query = new URLSearchParams([...kept, ...(value ? [[name, value]] : [])]).toString()
      router.replace(query ? `${action}?${query}` : action, { scroll: false })
    }, typingPauseMs)
  }

  return (
    <Form action={action} role="search" className="group relative min-w-0 flex-1" onSubmit={() => clearTimeout(timer.current)}>
      {kept.map(([key, value]) => (
        <input key={key} type="hidden" name={key} value={value} />
      ))}
      <Search size={18} aria-hidden className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted transition-colors group-focus-within:text-link" />
      <input ref={input} type="search" name={name} aria-label={label} placeholder={label} defaultValue={defaultValue} maxLength={100} enterKeyHint="search" autoComplete="off" onInput={(event) => searchSoon(event.currentTarget.value)} className={`${fieldClasses} pr-14 pl-11`} />
      <button type="submit" aria-label="Buscar" className="press absolute top-1/2 right-1.5 grid size-11 -translate-y-1/2 place-items-center rounded-md bg-fg text-page">
        <ArrowRight size={18} strokeWidth={2.5} aria-hidden />
      </button>
    </Form>
  )
}
