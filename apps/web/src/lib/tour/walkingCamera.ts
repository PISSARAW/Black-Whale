import { bobOf, breathOf, SPRINT_SPEED, WALK_SPEED } from './navigation'
import type { Vec2 } from './types'

interface WalkFrame {
  covered: Vec2
  delta: number
  seconds: number
  walked: number
  yaw: number
  amplitude: number
  speedScale: number
  enabled: boolean
}

const unit = (value: number) => Math.min(1, Math.max(0, value))

/** Follow the collision-resolved path. Roll around the optical axis leaves aim intact. */
export class WalkingCamera {
  private gait = 0
  private lean = 0

  reset() {
    this.gait = 0
    this.lean = 0
  }

  update(frame: WalkFrame) {
    const { covered, delta, yaw, seconds, walked, amplitude, enabled } = frame
    const speed = delta > 0 ? Math.hypot(...covered) / delta : 0
    const relative = frame.speedScale > 0 ? speed / frame.speedScale : 0
    const sprint = enabled ? unit((relative - WALK_SPEED) / (SPRINT_SPEED - WALK_SPEED)) : 0
    if (!enabled || !amplitude) {
      this.reset()
      return { sprint, bob: { rise: 0, roll: 0 }, breath: 0 }
    }
    const lateral = covered[0] * Math.cos(yaw) - covered[1] * Math.sin(yaw)
    const sideways = delta > 0 ? lateral / (delta * WALK_SPEED) : 0
    const blend = -Math.expm1(-Math.max(0, delta) / 0.095)
    this.lean += (Math.max(-1, Math.min(1, sideways)) - this.lean) * blend
    this.gait += (Math.min(1.25, speed / WALK_SPEED) - this.gait) * blend
    const bob = bobOf(walked, amplitude * this.gait)
    bob.roll -= this.lean * 0.012 * amplitude
    return { sprint, bob, breath: breathOf(seconds, amplitude * (1 - unit(this.gait))) }
  }
}

/** Preserve the 60 Hz response on stair treads at any frame rate. */
export function easeWalkingGround(current: number, target: number, delta: number): number {
  return current + (target - current) * (1 - 0.9 ** (60 * Math.max(0, delta)))
}
