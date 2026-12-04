'use client'

import { photoViews, type Inspection } from '@/shared/data/inspectionModel'
import { PhotoPicker } from '@/shared/ui/PhotoPicker'
import { addInspectionPhotoAction, removeInspectionPhotoAction } from '../actions'
import { StoredPhoto } from './StoredPhoto'

export function ViewPhotos({ orderId, inspection }: { orderId: string; inspection: Inspection }) {
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
      {photoViews.map(({ value, label }) => {
        const photos = inspection.photos.filter((photo) => photo.view === value && photo.stage === 'intake')
        return (
          <li key={value} className="grid content-start gap-2">
            <p className="kicker">{label}</p>
            {photos.map((photo) => (
              <StoredPhoto key={photo.id} fileName={photo.fileName} alt={label} remove={() => removeInspectionPhotoAction(orderId, photo.id)} />
            ))}
            <PhotoPicker label={`Foto: ${label.toLowerCase()}`} tall={!photos.length} send={(form) => addInspectionPhotoAction({ orderId, view: value, damageId: null }, form)} />
          </li>
        )
      })}
    </ul>
  )
}
