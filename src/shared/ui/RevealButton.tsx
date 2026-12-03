type RevealButtonProps = { visible: boolean; subject: string; onToggle: () => void }

export function RevealButton({ visible, subject, onToggle }: RevealButtonProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={`${visible ? 'Ocultar' : 'Mostrar'} ${subject}`}
      className="press grid size-11 place-items-center rounded-md text-muted hover:bg-subtle hover:text-fg"
    >
      <svg data-open={visible} viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden className="eye">
        <path d="M2 12C7 18.5 17 18.5 22 12" />
        <path className="eyeLid" d="M2 12C7 5.5 17 5.5 22 12" />
        <circle className="eyeIris" cx="12" cy="12" r="3" />
        <path className="eyeSlash" pathLength={1} d="M5 19L19 5" />
      </svg>
    </button>
  )
}
