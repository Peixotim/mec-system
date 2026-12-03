const base =
  'inline-flex items-center justify-center gap-2 rounded-md font-semibold whitespace-nowrap transition-colors duration-150 disabled:opacity-60'

const variants = {
  primary: 'bg-action text-onaction hover:bg-action-hover',
  secondary: 'border border-control bg-surface text-fg hover:bg-subtle',
  ghost: 'text-link hover:bg-subtle',
  danger: 'border border-control bg-surface text-danger hover:bg-subtle',
}

const sizes = { md: 'min-h-11 px-4', lg: 'min-h-13 px-6 text-base' }

export function buttonClasses(variant: keyof typeof variants = 'primary', size: keyof typeof sizes = 'md') {
  return `${base} ${variants[variant]} ${sizes[size]}`
}
