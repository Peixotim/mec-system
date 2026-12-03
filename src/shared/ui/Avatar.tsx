const tones = ['bg-soft text-onsoft', 'bg-infobg text-info', 'bg-warnbg text-warn', 'bg-okbg text-ok', 'bg-subtle text-fg']

function toneFor(name: string) {
  const hash = [...name].reduce((sum, letter) => sum + letter.charCodeAt(0), 0)
  return tones[hash % tones.length]
}

const sizes = { sm: 'size-6 text-[10px]', md: 'size-11 text-base', lg: 'size-16 text-2xl' }

export function Avatar({ name, size = 'md' }: { name: string; size?: keyof typeof sizes }) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('')
  return (
    <span aria-hidden className={`grid shrink-0 place-items-center rounded-full font-display font-extrabold ${toneFor(name)} ${sizes[size]}`}>
      {initials || '?'}
    </span>
  )
}
