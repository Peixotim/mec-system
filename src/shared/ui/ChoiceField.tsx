import type { LucideIcon } from 'lucide-react'

type Choice = { value: string; label: string; description?: string; icon?: LucideIcon }

type ChoiceFieldProps = { label: string; name: string; options: Choice[]; defaultValue?: string }

export function ChoiceField({ label, name, options, defaultValue = options[0].value }: ChoiceFieldProps) {
  return (
    <fieldset className="grid gap-2">
      <legend className="kicker mb-2">{label}</legend>
      <div className="grid grid-cols-2 gap-2">
        {options.map(({ value, label: text, description, icon: Icon }) => (
          <label
            key={value}
            className="press flex min-h-14 cursor-pointer items-center gap-3 rounded-lg px-4 py-3 font-bold shadow-[inset_0_0_0_1px_var(--border-control)] has-checked:bg-fg has-checked:text-page has-checked:shadow-card has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-link"
          >
            <input type="radio" name={name} value={value} defaultChecked={value === defaultValue} className="sr-only" />
            {Icon && <Icon size={18} aria-hidden className="shrink-0" />}
            <span className="grid min-w-0 gap-0.5">
              <span className="text-[15px]">{text}</span>
              {description && <span className="text-xs font-medium opacity-80">{description}</span>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
