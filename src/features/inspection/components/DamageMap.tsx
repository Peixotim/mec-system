'use client'

import { CarFront, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { carParts, damageKinds, labelOf, type CarPart, type Inspection, type Stage } from '@/shared/data/inspectionModel'
import type { ActionState } from '@/shared/lib/actionState'
import { ActionForm } from '@/shared/ui/ActionForm'
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog'
import { Modal, ModalClose } from '@/shared/ui/Modal'
import { PhotoFrame } from '@/shared/ui/PhotoFrame'
import { PhotoPicker } from '@/shared/ui/PhotoPicker'
import { TextArea } from '@/shared/ui/TextArea'
import { addDamageAction, addInspectionPhotoAction, removeDamageAction, removeInspectionPhotoAction } from '../actions'
import { StoredPhoto } from './StoredPhoto'

type MapProps = { orderId: string; inspection: Inspection; stage: Stage }

const tile = 'press grid min-h-16 content-center justify-items-center gap-1 rounded-lg px-1.5 py-2 text-center text-xs leading-tight font-semibold lg:min-h-18 lg:text-[15px]'

// The car seen from above: tap a part to record what is wrong with it.
export function DamageMap(props: MapProps) {
  return (
    <div className="grid gap-2 rounded-xl bg-surface p-3 shadow-card lg:gap-3 lg:p-7">
      <p aria-hidden className="kicker text-center">
        Frente
      </p>
      <ul className="grid grid-cols-3 gap-2 lg:gap-3">
        {carParts.map((part) => {
          const count = props.inspection.damages.filter((damage) => damage.part === part.value).length
          return (
            <li key={part.value} className={`grid ${part.wide ? 'col-span-3' : ''}`}>
              <Modal
                title={part.label}
                icon={CarFront}
                triggerClassName={`${tile} ${count ? 'bg-soft text-onsoft shadow-[inset_0_0_0_2px_var(--action-primary)]' : 'bg-subtle text-fg hover:bg-line'}`}
                trigger={
                  <>
                    {part.label}
                    {count > 0 && <span className="font-label font-bold tabular-nums">{count === 1 ? '1 avaria' : `${count} avarias`}</span>}
                  </>
                }
              >
                <PartDamages {...props} part={part.value} />
              </Modal>
            </li>
          )
        })}
      </ul>
      <p aria-hidden className="kicker text-center">
        Traseira
      </p>
    </div>
  )
}

function PartDamages({ orderId, inspection, stage, part }: MapProps & { part: CarPart }) {
  const [added, setAdded] = useState(0)
  const damages = inspection.damages.filter((damage) => damage.part === part)

  async function add(state: ActionState, form: FormData) {
    const next = await addDamageAction(orderId, part, state, form)
    if (!next.error) setAdded((count) => count + 1)
    return next
  }

  return (
    <div className="grid gap-5">
      {damages.length > 0 && (
        <ul className="grid gap-3">
          {damages.map((damage) => {
            const kind = labelOf(damageKinds, damage.kind)
            const open = damage.stage === stage
            const photos = inspection.photos.filter((photo) => photo.damageId === damage.id)
            return (
              <li key={damage.id} className="grid gap-3 rounded-lg bg-subtle p-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="grid gap-0.5">
                    <p className="font-bold">
                      {kind}
                      {damage.stage === 'delivery' && <span className="ml-2 text-sm text-danger">nova na entrega</span>}
                    </p>
                    {damage.note && <p className="text-sm text-muted">{damage.note}</p>}
                  </div>
                  {open && (
                    <ConfirmDialog
                      trigger={<Trash2 size={18} aria-hidden />}
                      triggerLabel={`Remover avaria: ${kind}`}
                      triggerClassName="press grid size-11 shrink-0 place-items-center rounded-full bg-surface text-muted hover:text-fg"
                      title="Remover avaria?"
                      message="As fotos dela também saem da vistoria."
                      confirmLabel="Remover"
                      action={() => removeDamageAction(orderId, damage.id)}
                    />
                  )}
                </div>
                {photos.length > 0 && (
                  <div className="grid grid-cols-2 gap-2">
                    {photos.map((photo) =>
                      open ? (
                        <StoredPhoto key={photo.id} fileName={photo.fileName} alt={kind} remove={() => removeInspectionPhotoAction(orderId, photo.id)} />
                      ) : (
                        <PhotoFrame key={photo.id} fileName={photo.fileName} alt={kind} />
                      ),
                    )}
                  </div>
                )}
                {open && <PhotoPicker label="Foto da avaria" send={(form) => addInspectionPhotoAction({ orderId, view: 'damage', damageId: damage.id }, form)} />}
              </li>
            )
          })}
        </ul>
      )}
      {/* The sheet stays open so the photo can be taken right after the note. */}
      <ModalClose value={null}>
        <div key={added}>
          <ActionForm action={add} submitLabel="Anotar avaria">
            <fieldset className="grid grid-cols-2 gap-2">
              <legend className="kicker mb-2">Tipo de avaria</legend>
              {damageKinds.map(({ value, label }) => (
                <label
                  key={value}
                  className="press flex min-h-11 cursor-pointer items-center justify-center rounded-lg text-sm font-semibold shadow-[inset_0_0_0_1px_var(--border-control)] has-checked:bg-fg has-checked:text-page has-focus-visible:outline-2 has-focus-visible:outline-link"
                >
                  <input type="radio" name="kind" value={value} className="sr-only" />
                  {label}
                </label>
              ))}
            </fieldset>
            <TextArea label="Detalhe" name="note" maxLength={300} placeholder="Canto direito, 10 cm" />
          </ActionForm>
        </div>
      </ModalClose>
    </div>
  )
}
