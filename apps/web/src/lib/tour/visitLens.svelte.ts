// Zoom changes the viewing angle, never the visitor's collision radius or position.
export class VisitLens {
  zoom = $state(1)
  dimming = $state(false)
  private value = 1
  private pending: ReturnType<typeof setTimeout> | null = null

  restoreZoom(raw: string | null) {
    const value = raw && /^\d+(?:\.\d+)?$/.test(raw) ? Number(raw) : 1
    this.value = this.zoom = value >= 1 && value <= 3.5 ? value : 1
  }

  scale(factor: number) {
    if (!Number.isFinite(factor) || factor <= 0) return
    this.zoom = Math.max(1, Math.min(3.5, this.zoom * factor))
  }

  wheel(event: WheelEvent) {
    if (event.ctrlKey || event.metaKey || event.defaultPrevented) return
    event.preventDefault()
    const delta = event.deltaY * (event.deltaMode === 0 ? 1 : 24)
    this.scale(Math.exp(-Math.max(-240, Math.min(240, delta)) * 0.0016))
  }

  field(base: number, delta: number, calm: boolean) {
    const target = this.zoom * (this.dimming ? 1.12 : 1)
    this.value += (target - this.value) * (calm ? 1 : -Math.expm1(-delta * 15))
    if (Math.abs(this.value - target) < 0.0005) this.value = target
    if (this.value === 1) return base
    return (360 / Math.PI) * Math.atan(Math.tan((base * Math.PI) / 360) / this.value)
  }

  // A short fade bridges rooms that have no walkable line between them.
  // Never move the physical camera through a wall to reach another deck.
  travel(arrive: () => void, instant: boolean) {
    this.dispose()
    if (instant) return arrive()
    this.dimming = true
    this.pending = setTimeout(() => {
      this.pending = null
      try {
        arrive()
      } finally {
        this.dimming = false
      }
    }, 150)
  }
  dispose() {
    if (this.pending !== null) clearTimeout(this.pending)
    this.pending = null
    this.dimming = false
  }
}
