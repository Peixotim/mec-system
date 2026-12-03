import { expect, test, vi } from 'vitest'
import { getOrder } from '@/shared/data/orders'
import { readDatabase } from '@/shared/data/store'
import { withTempData } from '@/test/tempData'
import { addPhotoAction } from './photoActions'

vi.mock('@/shared/auth/guards', () => ({ requireMechanic: vi.fn() }))
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))

withTempData()

test('a file that is not an image is refused and nothing is recorded', async () => {
  const order = (await readDatabase()).orders.find((candidate) => candidate.entries.length && candidate.status !== 'finished')!
  const form = new FormData()
  form.set('photo', new File(['<svg/>'], 'x.jpg', { type: 'image/jpeg' }))
  const result = await addPhotoAction({ orderId: order.id, entryId: order.entries[0].id, kind: 'before' }, form)
  expect(result.error).toBe('Envie uma foto em JPG, PNG ou WebP.')
  expect(await getOrder(order.id)).toEqual(order)
})
