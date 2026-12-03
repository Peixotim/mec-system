import { ArrowRight } from 'lucide-react'
import { buttonClasses } from './buttonClasses'

type SubmitButtonProps = { pending: boolean; label: string; pendingLabel: string; className?: string }

export function SubmitButton({ pending, label, pendingLabel, className = '' }: SubmitButtonProps) {
  return (
    <button type="submit" disabled={pending} aria-busy={pending} className={`${buttonClasses('primary', 'lg')} ${className}`}>
      <span key={String(pending)} className="inline-flex animate-swap items-center gap-2.5">
        {pending && <span aria-hidden className="size-4 animate-spin rounded-full border-2 border-onaction/30 border-t-onaction" />}
        {pending ? pendingLabel : label}
        {!pending && <ArrowRight size={18} strokeWidth={2.5} aria-hidden />}
      </span>
    </button>
  )
}
