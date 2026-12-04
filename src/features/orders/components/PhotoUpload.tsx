'use client'

import type { PhotoKind } from '@/shared/data/model'
import { PhotoPicker } from '@/shared/ui/PhotoPicker'
import { addPhotoAction } from '../photoActions'

type PhotoUploadProps = { orderId: string; entryId: string; kind: PhotoKind; label: string; tall: boolean }

export function PhotoUpload({ label, tall, ...target }: PhotoUploadProps) {
  return <PhotoPicker label={label} tall={tall} send={(form) => addPhotoAction(target, form)} />
}
