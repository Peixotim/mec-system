const base =
  'press inline-flex items-center justify-center gap-2 font-bold whitespace-nowrap disabled:opacity-50'

const variants = {
  primary: 'bg-action text-onaction shadow-action hover:-translate-y-0.5 hover:bg-action-hover',
  secondary: 'bg-subtle text-fg hover:bg-line',
  ghost: 'text-link hover:bg-subtle',
  danger: 'bg-soft text-onsoft hover:brightness-95',
}

const sizes = { md: 'min-h-11 rounded-md px-4 text-[15px]', lg: 'min-h-14 rounded-lg px-6 text-base' }

export function buttonClasses(variant: keyof typeof variants = 'primary', size: keyof typeof sizes = 'md') {
  return `${base} ${variants[variant]} ${sizes[size]}`
}
