import { restoreExpedition, startExpedition } from './island'

const key = 'explore-greed-island:expedition:v2'
const legacyKey = 'explore-greed-island:expedition:v1'

export function recoverExpedition() {
  try {
    const saved = localStorage.getItem(key)
    return restoreExpedition(saved ?? localStorage.getItem(legacyKey), saved === null)
  } catch {
    return startExpedition()
  }
}

export function persistExpedition(snapshot: string) {
  try {
    localStorage.setItem(key, snapshot)
  } catch {
    // Exploration stays available when local storage is unavailable.
  }
}
