import { account, send } from './api'
import type { GameId } from './library'
import { uploadDuringPlay } from './sync'

export function track(id: GameId) {
  let stopped = false
  let active = Date.now()
  const touch = () => {
    active = Date.now()
  }
  const player = account().catch(() => null)
  let running = false
  async function beat() {
    const profile = await player
    if (!profile || running || stopped || document.hidden) return
    running = true
    try {
      const game = Date.now() - active < 90000 ? id : null
      await send(profile.id, { action: 'pulse', game })
      if (!stopped) await uploadDuringPlay(profile.id)
    } catch {
      // Local play stays available offline. The hub resolves pending changes.
    } finally {
      running = false
    }
  }
  const events = ['pointerdown', 'keydown', 'touchstart', 'input']
  for (const name of events) window.addEventListener(name, touch, { passive: true })
  const timer = setInterval(beat, 20000)
  void beat()
  return () => {
    stopped = true
    clearInterval(timer)
    for (const name of events) window.removeEventListener(name, touch)
  }
}
