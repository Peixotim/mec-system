import { Search } from 'lucide-react'
import Form from 'next/form'
import { buttonClasses } from './buttonClasses'
import { fieldClasses } from './fieldClasses'

type SearchFormProps = { action: string; name?: string; label: string; defaultValue?: string; hidden?: Record<string, string | undefined> }

export function SearchForm({ action, name = 'busca', label, defaultValue, hidden = {} }: SearchFormProps) {
  return (
    <Form action={action} role="search" className="flex gap-2">
      {Object.entries(hidden).map(([key, value]) => value && <input key={key} type="hidden" name={key} value={value} />)}
      <input type="search" name={name} aria-label={label} placeholder={label} defaultValue={defaultValue} enterKeyHint="search" autoComplete="off" className={fieldClasses} />
      <button type="submit" aria-label="Buscar" className={buttonClasses('secondary')}>
        <Search size={20} aria-hidden />
      </button>
    </Form>
  )
}
