import { expect, test } from 'vitest'
import { withTempData } from '@/test/tempData'
import { DomainError } from './errors'
import { readPhoto, savePhoto, sniffImage } from './photos'

withTempData()

const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3])

test('image type comes from the bytes', () => {
  expect(sniffImage(jpeg)).toBe('jpg')
  expect(sniffImage(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe('png')
  expect(sniffImage(new TextEncoder().encode('RIFF0000WEBPVP8 '))).toBe('webp')
})

test('a saved photo can be read back', async () => {
  const fileName = await savePhoto(jpeg)
  expect((await readPhoto(fileName))?.type).toBe('image/jpeg')
})

test('photos reject unknown bytes, oversize and path traversal', async () => {
  await expect(savePhoto(new TextEncoder().encode('<svg/>'))).rejects.toBeInstanceOf(DomainError)
  const oversized = new Uint8Array(5 * 1024 * 1024 + 1)
  oversized.set(jpeg)
  await expect(savePhoto(oversized)).rejects.toBeInstanceOf(DomainError)
  expect(await readPhoto('../db.json')).toBeNull()
})
