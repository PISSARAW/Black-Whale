import { writable, type Writable } from 'svelte/store'

type Settings = {
  favorites: string[]
  recent: string[]
  pair: string[]
  votes: Record<string, string>
  scene: 'earth' | 'sea'
  night: boolean
  list: boolean
}
const defaults: Settings = {
  favorites: [],
  recent: [],
  pair: [],
  votes: {},
  scene: 'earth',
  night: false,
  list: false,
}
const key = 'black-whale.theories.workspace.v1'
function strings(value: unknown) {
  if (!Array.isArray(value)) return []
  return [...new Set(value.filter((x): x is string => typeof x === 'string'))]
}
function parseVotes(value: unknown): Record<string, string> {
  if (!value || typeof value !== 'object') return {}
  return Object.fromEntries(Object.entries(value).filter(([, vote]) => typeof vote === 'string'))
}
export function parseSettings(raw: string | null): Settings {
  try {
    const saved = JSON.parse(raw ?? '{}')
    return {
      favorites: strings(saved.favorites),
      recent: strings(saved.recent),
      pair: strings(saved.pair).slice(0, 2),
      votes: parseVotes(saved.votes),
      night: saved.night === true,
      scene: saved.scene === 'sea' ? 'sea' : 'earth',
      list: saved.list === true,
    }
  } catch {
    return defaults
  }
}
export const temporary = writable(false)
let memory: Settings | undefined
export const settings: Writable<Settings> = writable(defaults, (set) => {
  if (typeof window === 'undefined') return
  try {
    memory = parseSettings(localStorage.getItem(key))
  } catch {
    temporary.set(true)
  }
  // Hydrate the server markup first, then apply the saved theme, artwork and layout.
  queueMicrotask(() => set(memory ?? defaults))
  const sync = (event: StorageEvent) => {
    if (event.key === key || event.key === null) {
      memory = parseSettings(event.newValue)
      set(memory)
    }
  }
  window.addEventListener('storage', sync)
  return () => window.removeEventListener('storage', sync)
})
export function update(fn: (s: Settings) => Partial<Settings>) {
  if (typeof window === 'undefined') return
  settings.update((current) => {
    const s = memory ?? current
    const next = { ...s, ...fn(s) }
    memory = next
    try {
      localStorage.setItem(key, JSON.stringify(next))
      temporary.set(false)
    } catch {
      temporary.set(true)
    }
    return next
  })
}
export function bookmark(slug: string) {
  update((s) => ({
    favorites: s.favorites.includes(slug)
      ? s.favorites.filter((item) => item !== slug)
      : [slug, ...s.favorites],
  }))
}
export function remember(slug: string) {
  update((s) => ({ recent: [slug, ...s.recent.filter((item) => item !== slug)].slice(0, 30) }))
}
export function vote(key: string, id: string) {
  update((s) => {
    const votes = { ...s.votes }
    if (votes[key] === id) delete votes[key]
    else votes[key] = id
    return { votes }
  })
}
