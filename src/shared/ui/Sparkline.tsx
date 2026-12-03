const inset = 10

export function Sparkline({ values }: { values: number[] }) {
  if (values.length < 3) return null
  const max = Math.max(...values)
  const min = Math.min(...values)
  const span = max - min || 1
  const points = values.map((value, index) => ({
    x: (index / (values.length - 1)) * 100,
    y: 100 - inset - ((value - min) / span) * (100 - inset * 2),
  }))
  const last = points.at(-1)!

  return (
    <div aria-hidden className="relative h-14">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="sparkline absolute inset-0 size-full overflow-visible">
        <path d={points.map((point, index) => `${index ? 'L' : 'M'}${point.x.toFixed(2)},${point.y.toFixed(2)}`).join(' ')} vectorEffect="non-scaling-stroke" className="sparklineLine" />
      </svg>
      <span style={{ left: `${last.x}%`, top: `${last.y}%` }} className="sparklineDot absolute size-3 -translate-1/2 rounded-full bg-action" />
    </div>
  )
}
