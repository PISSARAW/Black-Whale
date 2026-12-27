import type { Bundle } from '../journey/bundle.server'
export function isAvailable(q: URLSearchParams, places: Map<string, string>, b: Bundle) {
  if (q.has('place') && !places.has(q.get('place')!)) return false
  for (const key of ['scene', 'eventId']) {
    if (q.has(key) && !b.history?.some((r) => r.id === q.get(key))) return false
  }
  if (q.has('lab') && !places.has('he-058')) return false
  return true
}
export function headers(shared: boolean) {
  return {
    'cache-control': 'private, no-store',
    'referrer-policy': 'no-referrer',
    ...(shared ? { 'x-robots-tag': 'noindex, follow' } : {}),
  }
}
