'use client'

import { useLayoutEffect, useRef } from 'react'
import { formatMoney } from '@/shared/lib/money'

export type CountKind = 'money' | 'number' | 'percent'

const percent = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 0 })
const whole = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 })
const formats: Record<CountKind, (value: number) => string> = {
  money: (value) => formatMoney(Math.round(value)),
  number: (value) => whole.format(value),
  percent: (value) => percent.format(value),
}

const duration = 800
const easeOutQuart = (progress: number) => 1 - (1 - progress) ** 4

// The climb never overshoots: halfway it would show a value that does not exist.
export function CountUp({ value, kind }: { value: number; kind: CountKind }) {
  const climbing = useRef<HTMLSpanElement>(null)
  const format = formats[kind]
  const text = format(value)

  useLayoutEffect(() => {
    const element = climbing.current
    if (!element || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const start = performance.now()
    let frame = 0
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration)
      element.textContent = format(value * easeOutQuart(progress))
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    element.textContent = format(0)
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      element.textContent = text
    }
  }, [value, format, text])

  return (
    <>
      <span aria-hidden ref={climbing} dangerouslySetInnerHTML={{ __html: text }} />
      <span className="sr-only">{text}</span>
    </>
  )
}
