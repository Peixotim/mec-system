type ChoiceRowProps = {
  legend: string
  name: string
  options: readonly { value: string; label: string }[]
  defaultValue?: string
  hint?: string
}

// Nothing comes ticked: every answer has to be looked at on the car.
export function ChoiceRow({ legend, name, options, defaultValue, hint }: ChoiceRowProps) {
  return (
    <fieldset className="grid gap-2">
      <legend className="mb-2 font-bold lg:text-[17px]">
        {legend}
        {hint && <span className="ml-2 text-sm font-medium text-muted">{hint}</span>}
      </legend>
      <div className="flex flex-wrap gap-1 rounded-lg bg-subtle p-1">
        {options.map(({ value, label }) => (
          <label
            key={value}
            className="press flex min-h-11 flex-1 lg:min-h-12 lg:text-[15px] cursor-pointer items-center justify-center rounded-md px-2 text-center text-sm font-semibold whitespace-nowrap has-checked:bg-fg has-checked:text-page has-focus-visible:outline-2 has-focus-visible:outline-link"
          >
            <input type="radio" name={name} value={value} defaultChecked={value === defaultValue} className="sr-only" />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
