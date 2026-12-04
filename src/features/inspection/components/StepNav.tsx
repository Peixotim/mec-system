import Link from 'next/link'

type StepNavProps = {
  steps: readonly string[]
  current: number
  reachable: number
  hrefFor: (step: number) => string
}

export function StepNav({ steps, current, reachable, hrefFor }: StepNavProps) {
  return (
    <nav aria-label="Etapas da vistoria" className="print:hidden">
      <ol className="grid auto-cols-fr grid-flow-col gap-2">
        {steps.map((label, index) => {
          const step = index + 1
          const content = (
            <>
              <span aria-hidden className={`h-1.5 rounded-full transition-colors duration-300 ${step <= current ? 'bg-action' : 'bg-line'}`} />
              <span className="text-xs leading-tight font-semibold lg:text-sm">
                {step}. {label}
              </span>
            </>
          )
          const classes = 'grid min-h-11 content-start gap-2 pt-1'
          return (
            <li key={label} className="grid">
              {step <= reachable ? (
                <Link href={hrefFor(step)} aria-current={step === current ? 'step' : undefined} className={`press ${classes} text-muted hover:text-fg aria-[current=step]:text-fg`}>
                  {content}
                </Link>
              ) : (
                <span aria-disabled="true" className={`${classes} text-muted opacity-60`}>
                  {content}
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
