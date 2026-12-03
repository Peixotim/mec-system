const perks = ['Fotos de antes e depois', 'Orçamento claro', 'QR code para o cliente']

export function AuthPanel() {
  return (
    <aside className="hidden flex-col justify-between bg-action p-12 text-onaction lg:flex">
      <p className="text-sm font-semibold tracking-wide uppercase opacity-80">Oficina mecânica</p>
      <div className="grid animate-rise gap-6">
        <p className="text-6xl leading-[0.98] font-extrabold tracking-[-0.05em]">
          Cada serviço,
          <br />
          registrado.
        </p>
        <ul className="grid gap-3 text-[17px] font-medium opacity-90">
          {perks.map((perk) => (
            <li key={perk} className="flex items-center gap-3 before:size-2 before:rounded-full before:bg-current">
              {perk}
            </li>
          ))}
        </ul>
      </div>
    </aside>
  )
}
