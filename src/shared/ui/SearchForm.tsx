import { ArrowRight, Search } from 'lucide-react'
import Form from 'next/form'
import { fieldClasses } from './fieldClasses'

type SearchFormProps = { action: string; name?: string; label: string; defaultValue?: string; hidden?: Record<string, string | undefined> }

export function SearchForm({ action, name = 'search', label, defaultValue, hidden = {} }: SearchFormProps) {
  return (
    <Form action={action} role="search" className="group relative min-w-0 flex-1">
      {Object.entries(hidden).map(([key, value]) => value && <input key={key} type="hidden" name={key} value={value} />)}
      <Search size={18} aria-hidden className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted transition-colors group-focus-within:text-link" />
      <input type="search" name={name} aria-label={label} placeholder={label} defaultValue={defaultValue} enterKeyHint="search" autoComplete="off" className={`${fieldClasses} pr-14 pl-11`} />
      <button type="submit" aria-label="Buscar" className="press absolute top-1/2 right-1.5 grid size-11 -translate-y-1/2 place-items-center rounded-md bg-fg text-page">
        <ArrowRight size={18} strokeWidth={2.5} aria-hidden />
      </button>
    </Form>
  )
}
