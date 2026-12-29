// Share only concurrent reads. Drop results immediately on success or failure.
// Never use this for a personalized response, a session or an operation with side effects.
export function concurrent<T>(load: (limit: number | null) => Promise<T>) {
  const pending = new Map<number | null, Promise<T>>()
  return function read(limit: number | null) {
    const active = pending.get(limit)
    if (active) return active
    const next = load(limit).finally(() => pending.delete(limit))
    pending.set(limit, next)
    return next
  }
}
