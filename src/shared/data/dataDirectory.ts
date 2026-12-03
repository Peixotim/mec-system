import path from 'node:path'

export function dataDirectory() {
  return path.resolve(process.env.DATA_DIR || 'data')
}
