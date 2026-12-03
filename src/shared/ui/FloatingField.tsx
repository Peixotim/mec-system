import { useId, type InputHTMLAttributes, type ReactNode } from 'react'

type FloatingFieldProps = InputHTMLAttributes<HTMLInputElement> & { label: string; name: string; trailing?: ReactNode }

export function FloatingField({ label, trailing, className = '', ...input }: FloatingFieldProps) {
  const id = useId()
  return (
    <div className="relative flex h-16 items-center rounded-[18px] border-[1.5px] border-control bg-surface pr-1.5 pl-[18px] transition-[border-color,box-shadow] duration-200 focus-within:border-action focus-within:ring-4 focus-within:ring-soft">
      <label htmlFor={id} className="pointer-events-none absolute top-2.5 left-[18px] text-xs font-semibold text-muted">
        {label}
      </label>
      <input id={id} {...input} className={`h-full w-full min-w-0 bg-transparent pt-4 text-[17px] font-medium text-fg outline-none placeholder:text-muted ${className}`} />
      {trailing}
    </div>
  )
}
