'use server'

import { requireMechanic } from '@/shared/auth/guards'
import { DomainError } from '@/shared/data/errors'
import type { PhotoKind } from '@/shared/data/model'
import { addPhoto, removePhoto } from '@/shared/data/orders'
import { savePhoto } from '@/shared/data/photos'
import type { ActionState } from '@/shared/lib/actionState'
import { attempt } from '@/shared/lib/attempt'

type PhotoTarget = { orderId: string; entryId: string; kind: PhotoKind }

export async function addPhotoAction({ orderId, entryId, kind }: PhotoTarget, form: FormData): Promise<ActionState> {
  await requireMechanic()
  return attempt(async () => {
    const photo = form.get('photo')
    if (!(photo instanceof Blob)) throw new DomainError('Escolha uma foto.')
    if (kind !== 'before' && kind !== 'after') throw new DomainError('Tipo de foto inválido.')
    await addPhoto(orderId, entryId, kind, await savePhoto(new Uint8Array(await photo.arrayBuffer())))
  })
}

export async function removePhotoAction(orderId: string, entryId: string, photoId: string): Promise<ActionState> {
  await requireMechanic()
  return attempt(() => removePhoto(orderId, entryId, photoId))
}
