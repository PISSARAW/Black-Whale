import { ambientWasEnabled, startAmbient } from '$lib/audio/ambient'
import { loadComfort } from '$lib/tour/comfort'

// Resume a saved audio preference even while its menu control is unmounted.
export function restorePreferences() {
  // One reactive system preference for the dock, catalogue and tour. The tour
  // may call this again when it mounts; the watcher replaces itself cleanly.
  loadComfort()
  if (!ambientWasEnabled()) return
  // Autoplay is blocked until the visitor interacts, so a returning listener's
  // preference is honoured on their first click or key press, not on load.
  const resume = () => {
    void startAmbient()
    teardown()
  }
  const teardown = () => {
    window.removeEventListener('pointerdown', resume)
    window.removeEventListener('keydown', resume)
  }
  window.addEventListener('pointerdown', resume, { once: true })
  window.addEventListener('keydown', resume, { once: true })
  return teardown
}
