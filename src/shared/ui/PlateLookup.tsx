import { ArrowRight } from 'lucide-react'
import Form from 'next/form'
import { buttonClasses } from './buttonClasses'
import { TextField } from './TextField'

export function PlateLookup({ defaultValue, error }: { defaultValue?: string; error?: string }) {
  return (
    <Form action="/ordens/nova" className="grid gap-4">
      <TextField label="Placa do veículo" name="placa" autoCapitalize="characters" autoComplete="off" spellCheck={false} enterKeyHint="next" placeholder="ABC1D23" className="min-h-13 text-xl font-semibold tracking-wide uppercase tabular-nums" defaultValue={defaultValue} autoFocus required />
      {error && (
        <p role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      )}
      <button type="submit" className={buttonClasses('primary', 'lg')}>
        Continuar
        <ArrowRight size={18} aria-hidden />
      </button>
    </Form>
  )
}
