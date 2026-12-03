export function Meter({ value, tone = 'bg-action' }: { value: number; tone?: string }) {
  const width = `${Math.min(Math.max(value, 0), 1) * 100}%`
  return (
    <span aria-hidden className="block h-2 overflow-hidden rounded-full bg-subtle">
      <span style={{ width }} className={`block h-full origin-left animate-grow rounded-full ${tone}`} />
    </span>
  )
}
