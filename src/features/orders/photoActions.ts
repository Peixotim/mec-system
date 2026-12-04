import { change } from '@/shared/api/resource'
import type { PhotoKind } from '@/shared/data/model'
import type { ActionState } from '@/shared/lib/actionState'
import { attempt } from '@/shared/lib/attempt'

type PhotoTarget = { orderId: string; entryId: string; kind: PhotoKind }

export function addPhotoAction({ orderId, entryId, kind }: PhotoTarget, form: FormData): Promise<ActionState> {
  return attempt(() => {
    form.set('kind', kind)
    return change(`/orders/${orderId}/entries/${entryId}/photos`, { method: 'POST', body: form })
  })
}

export function removePhotoAction(orderId: string, entryId: string, photoId: string): Promise<ActionState> {
  return attempt(() => change(`/orders/${orderId}/entries/${entryId}/photos/${photoId}`, { method: 'DELETE' }))
}
