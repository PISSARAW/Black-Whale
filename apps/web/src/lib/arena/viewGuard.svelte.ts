import type { PerspectiveCamera } from 'three'

/** One heartbeat per completed render. Combat and WebGL have independent clocks. */
export class ViewGuard {
  ready = $state(false)
  problem = $state<'lost' | 'stalled' | 'pause' | null>(null)
  generation = $state(0)
  private last = 0
  private fresh = false
  private canvas: HTMLCanvasElement | null = null

  private lost = () => {
    this.problem = 'lost'
  }
  render = (camera: PerspectiveCamera, canvas: HTMLCanvasElement) => {
    if (this.canvas !== canvas) {
      if (this.canvas) this.detach()
      this.canvas = canvas
      canvas.addEventListener('webglcontextlost', this.lost)
    }
    if (
      !camera.matrixWorld.elements.every(Number.isFinite) ||
      !camera.projectionMatrix.elements.every(Number.isFinite)
    ) {
      this.problem = 'stalled'
      return
    }
    this.fresh = true
    this.last = performance.now()
    this.ready = true
  }
  blocked(now: number) {
    if (this.ready && !this.problem && now - this.last > 6000) this.problem = 'stalled'
    // Slow devices can still present a new frame on every tick.
    const stalled = !this.fresh && now - this.last > 350
    this.fresh = false
    return !this.ready || !!this.problem || stalled
  }
  recover() {
    if (this.problem === 'lost' || this.problem === 'stalled') {
      this.detach()
      this.ready = false
      this.generation++
    }
    this.problem = null
  }
  detach() {
    this.canvas?.removeEventListener('webglcontextlost', this.lost)
    this.canvas = null
  }
}
