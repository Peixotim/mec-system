import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { dataDirectory } from './dataDirectory'
import type { Database } from './model'
import { seedDatabase } from './seed'

// ponytail: queue only serializes one server process; the NestJS back with PostgreSQL replaces this.
const shared = globalThis as typeof globalThis & { databaseQueue?: Promise<unknown> }

function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const result = (shared.databaseQueue ?? Promise.resolve()).then(task)
  shared.databaseQueue = result.catch(() => undefined)
  return result
}

function databaseFile() {
  return path.join(dataDirectory(), 'db.json')
}

async function load(): Promise<Database> {
  try {
    return JSON.parse(await readFile(databaseFile(), 'utf8')) as Database
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
    const seed = seedDatabase()
    await persist(seed)
    return seed
  }
}

async function persist(database: Database) {
  await mkdir(dataDirectory(), { recursive: true })
  const temporary = `${databaseFile()}.tmp`
  await writeFile(temporary, JSON.stringify(database, null, 2))
  await rename(temporary, databaseFile())
}

export function readDatabase(): Promise<Database> {
  return enqueue(load)
}

export function updateDatabase<T>(change: (database: Database) => T): Promise<T> {
  return enqueue(async () => {
    const database = await load()
    const result = change(database)
    await persist(database)
    return result
  })
}
