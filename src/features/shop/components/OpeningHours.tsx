'use client'

import { Clock } from 'lucide-react'
import { useSyncExternalStore } from 'react'
import { hoursOn, openState, weekdays } from '../openingHours'

const mondayFirst = [1, 2, 3, 4, 5, 6, 0]

function everyMinute(listener: () => void) {
  const timer = setInterval(listener, 60_000)
  return () => clearInterval(timer)
}

const currentMinute = () => Math.floor(Date.now() / 60_000)

export function OpeningHours() {
  // The server renders the table only; "open now" depends on when the visitor looks.
  const minute = useSyncExternalStore(everyMinute, currentMinute, () => null)
  const state = minute === null ? null : openState(new Date(minute * 60_000))

  return (
    <section aria-labelledby="hoursTitle" className="grid content-start gap-4 rounded-2xl bg-surface p-5 shadow-card sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="hoursTitle" className="kicker inline-flex items-center gap-2">
          <Clock size={13} strokeWidth={2.5} aria-hidden />
          Horário de atendimento
        </h2>
        {state && (
          <p className={`inline-flex min-h-8 animate-swap items-center gap-2 rounded-full px-3 text-xs font-bold ${state.open ? 'bg-okbg text-ok' : 'bg-warnbg text-warn'}`}>
            <span aria-hidden className="size-2 rounded-full bg-current" />
            {state.label}
          </p>
        )}
      </div>
      <dl className="grid tabular-nums">
        {mondayFirst.map((weekday) => (
          <div
            key={weekday}
            data-today={weekday === state?.weekday}
            className="flex min-h-11 items-center justify-between gap-4 rounded-sm px-3 text-[15px] data-[today=true]:bg-subtle data-[today=true]:font-bold"
          >
            <dt>
              {weekdays[weekday]}
              {weekday === state?.weekday && <span className="ml-2 text-xs font-bold text-link">hoje</span>}
            </dt>
            <dd className={hoursOn(weekday) === 'Fechado' ? 'text-muted' : 'font-semibold'}>{hoursOn(weekday)}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
