import { libraryKey, parseLibrary } from './library'
export type Saves = Record<string, string>
export type Backup = { revision: number; data: Saves; updated: string }
const allowed = new Set(
  [
    'games:v1',
    'games:exploration:v1',
    'greed-island',
    'clash:career:1',
    'arena-profile-v3',
    'hunt-v3-campaign',
    'strategy:save:v1',
    'strategy:save:v2',
    'strategy:campaign:v3',
    'infiltration:v2',
    'infiltration:v3',
    'infiltration:v4',
    'infiltration:campaign:v1',
    'investigation:portfolio',
    'investigation:room-1014',
    'tour:simulation:v1',
    'morena:save:v1',
  ].map((name) => 'black-whale:' + name),
)
export function isSave(key: string) {
  return allowed.has(key) || /^black-whale:investigation:case:[a-z0-9-]{1,80}$/i.test(key)
}
export function normalize(data: unknown): Saves {
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('Invalid data')
  const result: Saves = {}
  for (const key of Object.keys(data).sort()) {
    const raw = (data as Saves)[key]
    if (!isSave(key) || typeof raw !== 'string') throw new Error('Invalid key')
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') throw new Error('Invalid save')
    result[key] = key === libraryKey ? JSON.stringify(parseLibrary(raw)) : raw
  }
  return result
}
export function snapshot(store: Storage) {
  const entries: Saves = {}
  for (let i = 0; i < store.length; i++) {
    const key = store.key(i)
    if (key && isSave(key)) entries[key] = store.getItem(key)!
  }
  return normalize(entries)
}

function write(store: Storage, data: Saves) {
  const previous = snapshot(store)
  for (const key of Object.keys(previous)) if (!(key in data)) store.removeItem(key)
  for (const [key, value] of Object.entries(data)) store.setItem(key, value)
}

export function restore(store: Storage, data: Saves) {
  const previous = snapshot(store)
  const validated = normalize(data)
  try {
    write(store, validated)
  } catch (e) {
    write(store, previous)
    throw e
  }
}
export type Base = { revision: number; fingerprint: string }
export function reconcile(base: Base | null, local: string, remote: Base) {
  if (local === remote.fingerprint) return 'equal'
  if (!base) return remote.revision ? 'conflict' : 'push'
  if (base.revision === remote.revision) return 'push'
  return base.fingerprint === local ? 'pull' : 'conflict'
}
