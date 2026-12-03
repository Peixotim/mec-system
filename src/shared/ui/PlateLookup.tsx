import { ArrowRight } from 'lucide-react'
import Form from 'next/form'
import { buttonClasses } from './buttonClasses'
import { Field } from './Field'

export function PlateLookup({ defaultValue, error }: { defaultValue?: string; error?: string }) {
  return (
    <Form action="/ordens/nova" className="grid gap-5">
      <Field label="Placa do veículo">
        {(field) => (
          <div className="grid overflow-hidden rounded-xl border-[2.5px] border-fg bg-surface shadow-card transition-shadow focus-within:shadow-[0_0_0_4px_var(--action-subtle)]">
            <span aria-hidden className="flex h-7 items-center justify-center bg-info font-label text-[11px] font-bold tracking-[0.3em] text-page">
              BRASIL
            </span>
            <input
              {...field}
              name="placa"
              autoCapitalize="characters"
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="next"
              placeholder="ABC1D23"
              maxLength={8}
              defaultValue={defaultValue}
              autoFocus
              required
              className="h-20 w-full bg-transparent text-center font-label text-[2.5rem] font-bold tracking-[0.14em] uppercase tabular-nums placeholder:text-control focus:outline-none"
            />
          </div>
        )}
      </Field>
      {error && (
        <p role="alert" className="animate-shake text-sm font-medium text-danger">
          {error}
        </p>
      )}
      <button type="submit" className={`${buttonClasses('primary', 'lg')} h-16 lg:h-14`}>
        Continuar
        <ArrowRight size={18} strokeWidth={2.5} aria-hidden />
      </button>
    </Form>
  )
}
