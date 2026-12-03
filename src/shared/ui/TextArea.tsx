import type { TextareaHTMLAttributes } from 'react'
import { Field } from './Field'
import { fieldClasses } from './fieldClasses'

type TextAreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; name: string; hint?: string }

export function TextArea({ label, hint, ...textarea }: TextAreaProps) {
  return (
    <Field label={label} hint={hint}>
      {(field) => <textarea rows={3} {...field} {...textarea} className={`${fieldClasses} field-sizing-content py-2.5`} />}
    </Field>
  )
}
