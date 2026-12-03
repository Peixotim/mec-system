import { CalendarDays, CarFront } from 'lucide-react'
import type { Vehicle } from '@/shared/data/model'
import { TextField } from './TextField'

export function VehicleFields({ defaults, plate }: { defaults?: Vehicle; plate?: string }) {
  return (
    <>
      <TextField label="Placa" name="plate" icon={CarFront} autoCapitalize="characters" autoComplete="off" spellCheck={false} placeholder="ABC1D23" className="font-label tracking-[0.08em] uppercase tabular-nums" defaultValue={defaults?.plate ?? plate} required />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Marca" name="brand" autoComplete="off" autoCapitalize="words" placeholder="Fiat" defaultValue={defaults?.brand} required />
        <TextField label="Modelo" name="model" autoComplete="off" autoCapitalize="words" placeholder="Pulse" defaultValue={defaults?.model} required />
      </div>
      <TextField label="Ano" name="year" icon={CalendarDays} inputMode="numeric" autoComplete="off" maxLength={4} placeholder="2024" defaultValue={defaults?.year} required />
    </>
  )
}
