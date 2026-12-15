import { expect, it, vi, afterEach } from 'vitest'
import { get } from 'svelte/store'
import { favorites, mergeFavorites, temporary } from '../theories/favorites'
afterEach(() => {
  vi.unstubAllGlobals()
  favorites.set([])
  temporary.set(false)
})
it('preserves local favorites on merge and storage failure', () => {
  const setItem = vi.fn()
  vi.stubGlobal('localStorage', { setItem })
  favorites.set(['a', 'b'])
  mergeFavorites(['b', 'c'])
  expect(get(favorites)).toEqual(['a', 'b', 'c'])
  expect(setItem).toHaveBeenCalledWith('black-whale.theories.favorites.v1', '["a","b","c"]')
  setItem.mockImplementation(() => {
    throw Error('quota')
  })
  mergeFavorites(['d'])
  expect(get(favorites)).toEqual(['a', 'b', 'c'])
  expect(get(temporary)).toBe(true)
})
