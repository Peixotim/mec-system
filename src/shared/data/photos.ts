import { DomainError } from './errors'

const maxBytes = 5 * 1024 * 1024
const types = {
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
} as const
const fileNamePattern = /^[0-9a-f-]{36}\.(jpg|png|webp)$/
const storeName = 'photos'

type Extension = keyof typeof types

export function sniffImage(bytes: Uint8Array): Extension | null {
  const startsWith = (signature: number[], offset = 0) =>
    signature.every((byte, i) => bytes[offset + i] === byte)
  if (startsWith([0xff, 0xd8, 0xff])) return 'jpg'
  if (startsWith([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
    return 'png'
  if (
    startsWith([0x52, 0x49, 0x46, 0x46]) &&
    startsWith([0x57, 0x45, 0x42, 0x50], 8)
  )
    return 'webp'
  return null
}

// Photos live in the visitor's IndexedDB; without it (tests, old browsers) they stay in memory.
const memory = new Map<string, Blob>()
let opening: Promise<IDBDatabase> | null = null

function openPhotos() {
  opening ??= new Promise((resolve, reject) => {
    const request = indexedDB.open('workshopPhotos', 1)
    request.onupgradeneeded = () => request.result.createObjectStore(storeName)
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
  return opening
}

async function run<T>(
  mode: IDBTransactionMode,
  work: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const database = await openPhotos()
  return new Promise((resolve, reject) => {
    const request = work(
      database.transaction(storeName, mode).objectStore(storeName),
    )
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

const browserStore = () => typeof indexedDB !== 'undefined'

export async function savePhoto(bytes: Uint8Array): Promise<string> {
  const extension = sniffImage(bytes)
  if (!extension) throw new DomainError('Envie uma foto em JPG, PNG ou WebP.')
  if (bytes.length > maxBytes) throw new DomainError('A foto passa de 5 MB.')
  const fileName = `${crypto.randomUUID()}.${extension}`
  const blob = new Blob([new Uint8Array(bytes)], { type: types[extension] })
  if (browserStore())
    await run('readwrite', (store) => store.put(blob, fileName))
  else memory.set(fileName, blob)
  return fileName
}

export async function readPhoto(fileName: string): Promise<Blob | null> {
  if (!fileNamePattern.test(fileName)) return null
  if (!browserStore()) return memory.get(fileName) ?? null
  return (
    ((await run('readonly', (store) => store.get(fileName))) as
      | Blob
      | undefined) ?? null
  )
}

export async function deletePhotos(fileNames: string[]) {
  if (!browserStore())
    return fileNames.forEach((fileName) => memory.delete(fileName))
  await Promise.all(
    fileNames.map((fileName) =>
      run('readwrite', (store) => store.delete(fileName)),
    ),
  )
}

export async function clearPhotos() {
  if (browserStore()) await run('readwrite', (store) => store.clear())
  else memory.clear()
}
