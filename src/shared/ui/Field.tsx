import { useId, type ReactNode } from 'react'

type FieldProps = { label: string; hint?: string; children: (props: { id: string; 'aria-describedby'?: string }) => ReactNode }

export function Field({ label, hint, children }: FieldProps) {
  const id = useId()
  const hintId = hint ? `${id}hint` : undefined
  return (
    <div className="group grid gap-2">
      <label htmlFor={id} className="kicker transition-colors duration-200 group-focus-within:text-link">
        {label}
      </label>
      {children({ id, 'aria-describedby': hintId })}
      {hint && (
        <p id={hintId} className="text-[13px] font-medium text-muted">
          {hint}
        </p>
      )}
    </div>
  )
}
