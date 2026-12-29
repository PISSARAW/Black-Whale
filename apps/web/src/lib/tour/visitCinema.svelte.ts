const SHOT_SECONDS = 12
const PAN = Math.PI * 0.42

/** Playback only advances while the canvas is active. The user's yaw remains
 * authoritative when the film is paused or the visitor looks around. */
export class VisitCinema {
  playing = $state(false)
  progress = $state(0)
  next: (() => void) | null = null
  private elapsed = 0

  restart() {
    this.elapsed = 0
    this.progress = 0
  }
  pause() {
    this.playing = false
  }
  toggle() {
    this.playing = !this.playing
  }
  pan(heading: number, dt: number, still: boolean) {
    if (!this.playing || !this.next) return heading
    const before = this.elapsed / SHOT_SECONDS
    this.elapsed = Math.min(SHOT_SECONDS, this.elapsed + Math.min(0.25, dt))
    const after = this.elapsed / SHOT_SECONDS
    this.progress = Math.round(after * 100)
    if (after >= 1) {
      this.restart()
      this.next()
    }
    const ease = (t: number) => t * t * (3 - 2 * t)
    return still ? heading : heading + (ease(after) - ease(before)) * PAN
  }
}
