export function PlateTag({ plate, size = 'md' }: { plate: string; size?: 'md' | 'lg' }) {
  return (
    <span className="inline-flex shrink-0 flex-col overflow-hidden rounded-[7px] border-[1.5px] border-fg/75 bg-surface text-center leading-none">
      <span aria-hidden className={`bg-info ${size === 'lg' ? 'h-2' : 'h-1.5'}`} />
      <span className={`font-label font-bold tracking-[0.08em] tabular-nums ${size === 'lg' ? 'px-3 py-1.5 text-xl' : 'px-2 py-1 text-[13px]'}`}>{plate}</span>
    </span>
  )
}
