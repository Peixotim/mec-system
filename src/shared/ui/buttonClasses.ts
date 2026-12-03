const base =
  'press inline-flex items-center justify-center gap-2 rounded-md font-semibold whitespace-nowrap disabled:opacity-60'

const variants = {
  primary: 'bg-action text-onaction shadow-[0_10px_22px_-12px_var(--action-primary)] hover:bg-action-hover',
  secondary: 'bg-subtle text-fg hover:bg-line',
  ghost: 'text-link hover:bg-subtle',
  danger: 'bg-soft text-onsoft hover:brightness-95',
}

const sizes = { md: 'min-h-11 px-4 text-[15px]', lg: 'min-h-14 px-6 text-[17px]' }

export function buttonClasses(variant: keyof typeof variants = 'primary', size: keyof typeof sizes = 'md') {
  return `${base} ${variants[variant]} ${sizes[size]}`
}
