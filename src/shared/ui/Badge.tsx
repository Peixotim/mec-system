const tones = {
  neutral: 'bg-subtle text-fg',
  action: 'bg-soft text-onsoft',
  warn: 'bg-warnbg text-warn',
  ok: 'bg-okbg text-ok',
}

export type Tone = keyof typeof tones

export function Badge({ tone, label }: { tone: Tone; label: string }) {
  return <span className={`inline-block rounded-sm px-2 py-0.5 text-xs font-semibold whitespace-nowrap ${tones[tone]}`}>{label}</span>
}
