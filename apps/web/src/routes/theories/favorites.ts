import { writable } from 'svelte/store'

const key = 'black-whale.theories.favorites.v1'
export function parseFavorites(raw: string | null): string[] {
  try {
    const ids: unknown = JSON.parse(raw ?? '[]')
    return Array.isArray(ids) ? [...new Set(ids.filter((id) => typeof id === 'string'))] : []
  } catch {
    return []
  }
}

export const temporary = writable(false)
export const favorites = writable<string[]>([], (set) => {
  if (typeof window === 'undefined') return
  try {
    set(parseFavorites(localStorage.getItem(key)))
  } catch {
    temporary.set(true)
  }
  function sync(event: StorageEvent) {
    if (event.key === key || event.key === null) set(parseFavorites(event.newValue))
  }
  window.addEventListener('storage', sync)
  return () => window.removeEventListener('storage', sync)
})

export function toggleFavorite(id: string) {
  favorites.update((ids) => {
    const next = ids.includes(id) ? ids.filter((item) => item !== id) : [id, ...ids]
    try {
      localStorage.setItem(key, JSON.stringify(next))
      temporary.set(false)
    } catch {
      temporary.set(true)
    }
    return next
  })
}

export function mergeFavorites(saved: string[]) {
  favorites.update((ids) => {
    const next = [...new Set([...ids, ...saved])]
    try {
      localStorage.setItem(key, JSON.stringify(next))
      temporary.set(false)
      return next
    } catch {
      temporary.set(true)
      return ids
    }
  })
}
