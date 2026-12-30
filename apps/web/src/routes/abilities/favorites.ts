import { onMount } from 'svelte'
import { writable } from 'svelte/store'
import { hatsuPanelOpen } from '$lib/nen/hatsuState'
import { readHatsuFavorites, saveHatsuFavorites } from '$lib/nen/hatsuPicker'

// The global Hatsu picker can change the same list without a storage event.
export function powerFavorites() {
  const favorites = writable<string[]>([])
  function sync() {
    favorites.set(readHatsuFavorites())
  }
  onMount(() => {
    sync()
    const unsubscribe = hatsuPanelOpen.subscribe((open) => {
      if (!open) sync()
    })
    window.addEventListener('storage', sync)
    return () => {
      unsubscribe()
      window.removeEventListener('storage', sync)
    }
  })
  function toggleFavorite(id: string) {
    favorites.update((ids) => {
      const next = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]
      saveHatsuFavorites(next)
      return next
    })
  }
  return { favorites, toggleFavorite }
}
