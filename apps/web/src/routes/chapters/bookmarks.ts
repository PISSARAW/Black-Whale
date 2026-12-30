import { writable } from 'svelte/store'

const key = 'black-whale:chapter-bookmarks:v1'
const saved = writable<number[]>([])
export const bookmarks = { subscribe: saved.subscribe }

function restore() {
  try {
    const ids: unknown = JSON.parse(localStorage.getItem(key) ?? '[]')
    if (Array.isArray(ids)) saved.set(ids.filter(Number.isSafeInteger))
  } catch {
    // When storage is unavailable, keep the current tab's in-memory selection.
  }
}

export function watchBookmarks() {
  restore()
  function sync(event: StorageEvent) {
    if (event.key === key || event.key === null) restore()
  }
  window.addEventListener('storage', sync)
  return () => window.removeEventListener('storage', sync)
}

export function toggleBookmark(number: number) {
  saved.update((ids) => {
    const next = ids.includes(number) ? ids.filter((id) => id !== number) : [...ids, number]
    try {
      localStorage.setItem(key, JSON.stringify(next))
    } catch {
      // Private browsing may disable persistent storage.
    }
    return next
  })
}
