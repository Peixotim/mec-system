import path from 'node:path'

export function dataDirectory() {
  return path.resolve(/*turbopackIgnore: true*/ process.env.DATA_DIR || 'data')
}
