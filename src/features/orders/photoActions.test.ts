import { expect, test } from 'vitest'
import { getOrder } from '@/shared/data/orders'
import { readDatabase } from '@/shared/data/store'
import { withSampleData } from '@/test/sampleData'
import { addPhotoAction } from './photoActions'


withSampleData()

test('a file that is not an image is refused and nothing is recorded', async () => {
  const order = readDatabase().orders.find((candidate) => candidate.entries.length && candidate.status !== 'finished')!
  const form = new FormData()
  form.set('photo', new File(['<svg/>'], 'x.jpg', { type: 'image/jpeg' }))
  const result = await addPhotoAction({ orderId: order.id, entryId: order.entries[0].id, kind: 'before' }, form)
  expect(result.error).toBe('Envie uma foto em JPG, PNG ou WebP.')
  expect(getOrder(readDatabase(), order.id)).toEqual(order)
})
