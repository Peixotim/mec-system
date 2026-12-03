'use client'

import { useId, useState } from 'react'
import { accessCodeLength } from '@/shared/lib/accessCode'
import { RevealButton } from '@/shared/ui/RevealButton'

const slots = Array.from({ length: accessCodeLength }, (_, index) => index)

export function CodeInput({ label, name, refusals }: { label: string; name: string; refusals: number }) {
  const [code, setCode] = useState('')
  const [visible, setVisible] = useState(false)
  const id = useId()
  const active = Math.min(code.length, accessCodeLength - 1)

  return (
    <div className="group grid gap-2">
      <div className="-my-2 flex items-center justify-between gap-3">
        <label htmlFor={id} className="kicker transition-colors duration-200 group-focus-within:text-link">
          {label}
        </label>
        <RevealButton visible={visible} subject="código" onToggle={() => setVisible(!visible)} />
      </div>
      <div className="relative">
        {/* One real field over the boxes keeps paste, delete and the phone keyboard native. */}
        <input
          id={id}
          name={name}
          value={code}
          onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, accessCodeLength))}
          onSelect={(event) => event.currentTarget.setSelectionRange(code.length, code.length)}
          inputMode="numeric"
          autoComplete="off"
          enterKeyHint="done"
          pattern={`\\d{${accessCodeLength}}`}
          title={`${accessCodeLength} números`}
          required
          className="absolute inset-0 z-10 size-full cursor-text text-base opacity-0"
        />
        <div key={refusals} aria-hidden className={`grid grid-cols-6 gap-2 ${refusals ? 'animate-shake' : ''}`}>
          {slots.map((slot) => (
            <span
              key={slot}
              data-active={slot === active}
              className="grid h-16 place-items-center rounded-lg bg-surface shadow-[inset_0_0_0_1px_var(--border-control)] transition-[translate,scale,box-shadow] duration-300 ease-(--spring-soft) group-focus-within:data-[active=true]:-translate-y-0.5 group-focus-within:data-[active=true]:scale-[1.04] group-focus-within:data-[active=true]:shadow-[inset_0_0_0_1.5px_var(--action-primary),0_0_0_4px_var(--action-subtle)] lg:h-14"
            >
              {code[slot] &&
                (visible ? (
                  <span className="animate-swap font-display text-2xl font-extrabold tabular-nums">{code[slot]}</span>
                ) : (
                  <span className="size-3 animate-pop rounded-full bg-fg" />
                ))}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
