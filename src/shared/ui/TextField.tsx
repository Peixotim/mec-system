import type { InputHTMLAttributes } from 'react'
import { Field } from './Field'
import { fieldClasses } from './fieldClasses'

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & { label: string; name: string; hint?: string }

export function TextField({ label, hint, className = '', ...input }: TextFieldProps) {
  return (
    <Field label={label} hint={hint}>
      {(field) => <input {...field} {...input} className={`${fieldClasses} ${className}`} />}
    </Field>
  )
}
