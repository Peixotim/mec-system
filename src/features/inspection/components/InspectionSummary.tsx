import { TriangleAlert } from 'lucide-react'
import { carParts, checklistItems, damageKinds, fuelLevels, labelOf, photoViews, warningLights } from '@/shared/data/inspectionModel'
import { deliveryDifferences, type ClientInspection } from '@/shared/data/inspections'
import { PhotoFrame } from '@/shared/ui/PhotoFrame'

const card = 'grid gap-3 rounded-xl bg-surface p-5 shadow-card'
const title = 'font-display text-lg font-extrabold tracking-[-0.02em]'
const allViews = [...photoViews, { value: 'damage', label: 'Avaria' }] as const

function DamageList({ damages }: { damages: ClientInspection['damages'] }) {
  if (!damages.length) return <p className="text-muted">Nenhuma avaria anotada.</p>
  return (
    <ul className="grid gap-4">
      {damages.map((damage, index) => {
        const name = `${labelOf(carParts, damage.part)}: ${labelOf(damageKinds, damage.kind).toLowerCase()}`
        return (
          <li key={index} className="grid gap-2">
            <p className="font-bold">{name}</p>
            {damage.note && <p className="text-sm text-muted">{damage.note}</p>}
            {damage.photos.length > 0 && (
              <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
                {damage.photos.map((fileName, photo) => (
                  <PhotoFrame key={`${photo}${fileName}`} fileName={fileName} alt={name} />
                ))}
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}

function Items({ items }: { items: ClientInspection['items'] }) {
  return (
    <dl className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
      {checklistItems.map(({ value, label }) => (
        <div key={value} className="flex justify-between gap-3 border-b border-line py-2">
          <dt>{label}</dt>
          <dd className={items[value] === 'present' ? 'font-bold' : 'text-muted'}>{items[value] === 'present' ? 'Tem' : 'Não tem'}</dd>
        </div>
      ))}
    </dl>
  )
}

export function ArrivalSummary({ inspection, mileageKm }: { inspection: ClientInspection; mileageKm: number }) {
  const photos = inspection.photos.filter((photo) => photo.stage === 'intake')
  const lights = inspection.warningLights.map((light) => labelOf(warningLights, light)).join(', ')
  return (
    <div className="grid gap-4">
      <section className={card}>
        <h2 className={title}>Como chegou</h2>
        <p className="tabular-nums">
          Combustível <strong>{labelOf(fuelLevels, inspection.fuelLevel)}</strong> · {mileageKm.toLocaleString('pt-BR')} km
        </p>
        <p>
          Luzes no painel: <strong>{lights || 'nenhuma'}</strong>
        </p>
        <Items items={inspection.items} />
        {inspection.belongings && <p className="whitespace-pre-line">Pertences: {inspection.belongings}</p>}
        {inspection.notes && <p className="whitespace-pre-line">Observações: {inspection.notes}</p>}
      </section>
      <section className={card}>
        <h2 className={title}>Avarias na entrada</h2>
        <DamageList damages={inspection.damages.filter((damage) => damage.stage === 'intake')} />
      </section>
      {photos.length > 0 && (
        <section className={card}>
          <h2 className={title}>Fotos da entrada</h2>
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {photos.map((photo, index) => {
              const label = labelOf(allViews, photo.view)
              return (
                <li key={`${index}${photo.fileName}`} className="grid gap-2">
                  <span className="kicker">{label}</span>
                  <PhotoFrame fileName={photo.fileName} alt={label} />
                </li>
              )
            })}
          </ul>
        </section>
      )}
    </div>
  )
}

export function Differences({ inspection }: { inspection: ClientInspection }) {
  const { delivery } = inspection
  if (!delivery) return null
  const { missingItems, lessFuel, newDamages } = deliveryDifferences(inspection)
  const changed = [
    ...missingItems.map((item) => `${labelOf(checklistItems, item)}: chegou com o carro e não está na saída.`),
    ...(lessFuel ? [`Combustível menor: ${labelOf(fuelLevels, inspection.fuelLevel)} na entrada, ${labelOf(fuelLevels, delivery.fuelLevel)} na saída.`] : []),
    ...(newDamages.length ? [`Avarias novas desde a entrada: ${newDamages.length}.`] : []),
  ]
  return (
    <section className={card}>
      <h2 className={title}>Entrega comparada com a entrada</h2>
      <p className="tabular-nums">
        Saída com combustível <strong>{labelOf(fuelLevels, delivery.fuelLevel)}</strong> · {delivery.mileageKm.toLocaleString('pt-BR')} km
      </p>
      {changed.length ? (
        <ul className="grid gap-2">
          {changed.map((line) => (
            <li key={line} className="flex gap-2 rounded-lg bg-soft p-3 font-semibold text-onsoft">
              <TriangleAlert size={18} aria-hidden className="mt-0.5 shrink-0" />
              {line}
            </li>
          ))}
        </ul>
      ) : (
        <p className="font-bold">Itens, combustível e avarias conferem com a entrada.</p>
      )}
      {newDamages.length > 0 && <DamageList damages={newDamages} />}
      {delivery.notes && <p className="whitespace-pre-line">Observações: {delivery.notes}</p>}
    </section>
  )
}
