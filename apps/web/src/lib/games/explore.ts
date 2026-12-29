import type { GameId } from './library'
const meteorLocations = new Set([
  'decharge',
  'eglise',
  'audiovisuel',
  'auditorium',
  'abords',
  'cimetiere',
  'repetition',
  'quartier',
  'foret',
  'decombres',
  'usine',
  'vallee-brumeuse',
])
const key = 'black-whale:games:exploration:v1'
type Visits = Record<string, string[]>
export function visits(): Visits {
  try {
    const raw = JSON.parse(localStorage.getItem(key) ?? '{}')
    const result: Visits = {}
    for (const [name, values] of Object.entries(raw)) {
      if (Array.isArray(values))
        result[name] = values.filter((item) => typeof item === 'string').slice(0, 120)
    }
    return result
  } catch {
    return {}
  }
}
export function visit(kind: string, item: string) {
  if (!item || item.length > 150) return
  const data = visits()
  const set = data[kind] ?? []
  if (set.includes(item) || set.length >= 120) return
  data[kind] = [...set, item]
  try {
    localStorage.setItem(key, JSON.stringify(data))
  } catch {
    return
  }
}
export function explore(id: GameId, url: URL) {
  const query = url.searchParams
  if (id === 'meteor') {
    const place = query.get('lieu') ?? 'decharge'
    if (meteorLocations.has(place)) visit('locations', place)
  }
  if (id !== 'reconstruction') return
  visit('events', query.get('event') ?? '')
  if (query.get('view') === 'scene') visit('scene', '3d')
  if (query.has('follow')) visit('follow', 'person')
  if (query.get('changes') === '1') visit('changes', 'filter')
}
export function exploration() {
  const data = visits()
  const values = Object.fromEntries(Object.entries(data).map(([k, v]) => [k, v.length]))
  return {
    ...values,
    forest: Number(data.locations?.includes('foret') ?? false),
    church: Number(data.locations?.includes('eglise') ?? false),
  }
}
