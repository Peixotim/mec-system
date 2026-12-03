import type { ReactNode } from 'react'

type RingSegment = { value: number; stroke: string }

const gap = 2

export function Ring({ segments, children }: { segments: RingSegment[]; children: ReactNode }) {
  const total = segments.reduce((sum, segment) => sum + segment.value, 0)
  const visible = segments.filter((segment) => segment.value > 0)
  const gaps = visible.length > 1 ? gap : 0
  let offset = 0

  return (
    <div className="relative grid size-28 shrink-0 place-items-center">
      <svg aria-hidden viewBox="0 0 120 120" className="absolute inset-0 -rotate-90">
        <circle cx="60" cy="60" r="50" pathLength={100} className="fill-none stroke-subtle" strokeWidth="12" />
        {total > 0 &&
          visible.map((segment) => {
            const length = (segment.value / total) * 100 - gaps
            const arc = (
              <circle
                key={segment.stroke}
                cx="60"
                cy="60"
                r="50"
                pathLength={100}
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={`${Math.max(length, 0.1)} 100`}
                strokeDashoffset={-offset}
                className={`ringArc fill-none ${segment.stroke}`}
              />
            )
            offset += length + gaps
            return arc
          })}
      </svg>
      <div className="relative text-center">{children}</div>
    </div>
  )
}
