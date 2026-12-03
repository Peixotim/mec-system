import type { LucideIcon } from 'lucide-react'
import type { InputHTMLAttributes, ReactNode } from 'react'
import { Field } from './Field'
import { fieldClasses } from './fieldClasses'

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  name: string
  hint?: string
  icon?: LucideIcon
  trailing?: ReactNode
}

export function TextField({ label, hint, icon: Icon, trailing, className = '', ...input }: TextFieldProps) {
  return (
    <Field label={label} hint={hint}>
      {(field) => (
        <div className="fieldBox relative">
          {Icon && (
            <Icon
              size={18}
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted transition-colors duration-200 group-focus-within:text-link"
            />
          )}
          <input {...field} {...input} className={`${fieldClasses} ${Icon ? 'pl-11' : ''} ${trailing ? 'pr-14' : ''} ${className}`} />
          {trailing && <div className="absolute inset-y-0 right-1.5 flex items-center">{trailing}</div>}
        </div>
      )}
    </Field>
  )
}
