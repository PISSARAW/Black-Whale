import { restoreExpedition, startExpedition, type Expedition } from './island'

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

export function trackExpedition(read: () => Expedition, tick: () => void) {
  tick()
  const timer = window.setInterval(tick, 250)
  const save = () => persistExpedition(JSON.stringify(read()))
  window.addEventListener('pagehide', save)
  return () => {
    window.clearInterval(timer)
    window.removeEventListener('pagehide', save)
  }
}
