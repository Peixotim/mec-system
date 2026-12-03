import type { SelectHTMLAttributes } from 'react'
import { Field } from './Field'
import { fieldClasses } from './fieldClasses'

type SelectFieldProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string
  name: string
  options: { value: string; label: string }[]
}

export function SelectField({ label, options, ...select }: SelectFieldProps) {
  return (
    <Field label={label}>
      {(field) => (
        <select {...field} {...select} className={fieldClasses}>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      )}
    </Field>
  )
}
