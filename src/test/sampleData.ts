import { beforeEach } from 'vitest'
import { resetDatabase } from '@/shared/data/store'

export function withSampleData() {
  beforeEach(resetDatabase)
}
