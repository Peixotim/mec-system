// ponytail: counters live in memory of one process and are never swept; move to Redis with the real back.
export function createRateLimiter(max: number, windowMs: number, now: () => number = Date.now) {
  const windows = new Map<string, { count: number; resetAt: number }>()
  return (key: string): boolean => {
    const current = windows.get(key)
    if (!current || current.resetAt <= now()) {
      windows.set(key, { count: 1, resetAt: now() + windowMs })
      return true
    }
    current.count += 1
    return current.count <= max
  }
}
