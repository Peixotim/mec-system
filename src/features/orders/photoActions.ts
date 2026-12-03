import { authorize } from '@/shared/auth/staffSession'
import { DomainError } from '@/shared/data/errors'
import type { PhotoKind } from '@/shared/data/model'
import { addPhoto, removePhoto } from '@/shared/data/orders'
import { deletePhotos, savePhoto } from '@/shared/data/photos'
import type { ActionState } from '@/shared/lib/actionState'
import { attempt } from '@/shared/lib/attempt'

type PhotoTarget = { orderId: string; entryId: string; kind: PhotoKind }

export function addPhotoAction({ orderId, entryId, kind }: PhotoTarget, form: FormData): Promise<ActionState> {
  return attempt(async () => {
    authorize('service.write')
    const photo = form.get('photo')
    if (!(photo instanceof Blob)) throw new DomainError('Escolha uma foto.')
    const fileName = await savePhoto(new Uint8Array(await photo.arrayBuffer()))
    await addPhoto(orderId, entryId, kind, fileName).catch(async (error) => {
      await deletePhotos([fileName])
      throw error
    })
  })
}

export function removePhotoAction(orderId: string, entryId: string, photoId: string): Promise<ActionState> {
  return attempt(async () => {
    authorize('service.write')
    await deletePhotos(await removePhoto(orderId, entryId, photoId))
  })
}
