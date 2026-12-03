const tones = {
  neutral: 'bg-subtle text-fg',
  info: 'bg-infobg text-info',
  action: 'bg-soft text-onsoft',
  warn: 'bg-warnbg text-warn',
  ok: 'bg-okbg text-ok',
}

export type Tone = keyof typeof tones

export function Badge({ tone, label }: { tone: Tone; label: string }) {
  return <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${tones[tone]}`}>{label}</span>
}
