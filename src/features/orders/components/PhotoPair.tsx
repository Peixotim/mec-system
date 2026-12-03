import { X } from 'lucide-react'
import type { PhotoKind, ServiceEntry } from '@/shared/data/model'
import { photoUrl } from '@/shared/data/photos'
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog'
import { PhotoFrame } from '@/shared/ui/PhotoFrame'
import { removePhotoAction } from '../photoActions'
import { PhotoUpload } from './PhotoUpload'

const columns: { kind: PhotoKind; title: string }[] = [
  { kind: 'before', title: 'Antes' },
  { kind: 'after', title: 'Depois' },
]

export function PhotoPair({ orderId, entry, editable }: { orderId: string; entry: ServiceEntry; editable: boolean }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {columns.map(({ kind, title }) => {
        const photos = entry.photos.filter((photo) => photo.kind === kind)
        return (
          <div key={kind} className="grid content-start gap-2">
            <p className="text-sm font-medium text-muted">{title}</p>
            {photos.map((photo) => (
              <div key={photo.id} className="relative">
                <PhotoFrame url={photoUrl(photo.fileName)} alt={`${title}: ${entry.title}`} />
                {editable && (
                  <ConfirmDialog
                    trigger={<X size={18} aria-hidden />}
                    triggerLabel="Remover foto"
                    triggerClassName="absolute top-1 right-1 grid size-11 place-items-center rounded-full bg-black/60 text-white"
                    title="Remover foto?"
                    message="Ela deixa de aparecer na ordem."
                    confirmLabel="Remover"
                    action={removePhotoAction.bind(null, orderId, entry.id, photo.id)}
                  />
                )}
              </div>
            ))}
            {editable && <PhotoUpload orderId={orderId} entryId={entry.id} kind={kind} label={`Foto ${title.toLowerCase()}`} />}
            {!editable && photos.length === 0 && <p className="text-sm text-muted">Sem foto</p>}
          </div>
        )
      })}
    </div>
  )
}
