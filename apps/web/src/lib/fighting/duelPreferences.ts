import { writable } from 'svelte/store'

export type DuelPreferences = {
  left: boolean
  scale: number
  vibration: boolean
  assist: boolean
}
const fallback: DuelPreferences = { left: false, scale: 1, vibration: false, assist: false }
const key = 'black-whale:clash:access:v1'

export function restoreControls(value: Partial<DuelPreferences> | null) {
  return {
    left: value?.left === true,
    scale: value?.scale === 1.15 || value?.scale === 0.9 ? value.scale : 1,
    vibration: value?.vibration === true,
    assist: value?.assist === true,
  }
}
function read() {
  try {
    return restoreControls(JSON.parse(localStorage.getItem(key) ?? '{}'))
  } catch {
    return fallback
  }
}
export const duelPreferences = writable<DuelPreferences>(fallback)
let initialized = false
export function loadPreferences() {
  if (!initialized && typeof window !== 'undefined') {
    duelPreferences.set(read())
    initialized = true
  }
}
export function changePreference(patch: Partial<DuelPreferences>) {
  duelPreferences.update((current) => {
    const value = { ...current, ...patch }
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* Keep the change for this session. */
    }
    return value
  })
}
