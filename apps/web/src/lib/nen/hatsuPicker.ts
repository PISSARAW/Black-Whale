import { hatsuById, type HatsuProfile } from './hatsuRegistry'
import { localizeHatsu } from '$lib/i18n/hatsu'

const storageKey = 'black-whale:favorite-hatsus'

export function readHatsuFavorites(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
    return Array.isArray(value) ? value.filter((id) => typeof id === 'string') : []
  } catch {
    return []
  }
}

export function saveHatsuFavorites(ids: string[]) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(ids))
  } catch {
    // The current selection still works when browser storage is disabled.
  }
}

export function normalizeHatsu(value: string) {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
}

export function indexHatsu(profile: HatsuProfile) {
  const original = hatsuById(profile.id) ?? profile
  const fr = localizeHatsu(original, 'fr')
  return {
    profile,
    text: normalizeHatsu(
      [original.name, fr.name, original.owner, fr.owner, original.action, fr.action].join(' '),
    ),
  }
}
