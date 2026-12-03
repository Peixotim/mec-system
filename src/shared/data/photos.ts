import { randomUUID } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { dataDirectory } from './dataDirectory'
import { DomainError } from './errors'

const maxBytes = 5 * 1024 * 1024
const types = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' } as const
const fileNamePattern = /^[0-9a-f-]{36}\.(jpg|png|webp)$/

type Extension = keyof typeof types

export function sniffImage(bytes: Uint8Array): Extension | null {
  const startsWith = (signature: number[], offset = 0) => signature.every((byte, i) => bytes[offset + i] === byte)
  if (startsWith([0xff, 0xd8, 0xff])) return 'jpg'
  if (startsWith([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return 'png'
  if (startsWith([0x52, 0x49, 0x46, 0x46]) && startsWith([0x57, 0x45, 0x42, 0x50], 8)) return 'webp'
  return null
}

const uploadsDirectory = () => path.join(dataDirectory(), 'uploads')

export async function savePhoto(bytes: Uint8Array): Promise<string> {
  const extension = sniffImage(bytes)
  if (!extension) throw new DomainError('Envie uma foto em JPG, PNG ou WebP.')
  if (bytes.length > maxBytes) throw new DomainError('A foto passa de 5 MB.')
  const fileName = `${randomUUID()}.${extension}`
  await mkdir(uploadsDirectory(), { recursive: true })
  await writeFile(path.join(uploadsDirectory(), fileName), bytes)
  return fileName
}

export async function readPhoto(fileName: string) {
  const match = fileNamePattern.exec(fileName)
  if (!match) return null
  try {
    const bytes = await readFile(path.join(uploadsDirectory(), fileName))
    return { bytes: new Uint8Array(bytes), type: types[match[1] as Extension] }
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null
    throw error
  }
}

export function photoUrl(fileName: string) {
  return fileName === 'sample' ? '/samplePhoto.svg' : `/fotos/${fileName}`
}
