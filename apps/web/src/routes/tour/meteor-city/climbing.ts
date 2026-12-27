import type { Terrain } from './terrain'
import type { Point } from './walking'

interface Ledge extends Point {
  height: number
}
export interface Grip {
  start: Ledge
  end: Ledge
  elapsed: number
  duration: number
}

// Make room for the whole body above the lip, not just its landing point.
function clearPull(terrain: Terrain, start: Ledge, end: Ledge) {
  if (!terrain.canRise(start, start.height, end.height)) return false
  const samples = Math.ceil(Math.hypot(end.x - start.x, end.z - start.z) / 0.07)
  for (let i = 1; i <= samples; i++) {
    const p = {
      x: start.x + ((end.x - start.x) * i) / samples,
      z: start.z + ((end.z - start.z) * i) / samples,
    }
    if (terrain.floor(p, end.height, 0.005) === null) return false
  }
  return true
}

export function findGrip(terrain: Terrain, start: Ledge, direction: Point): Grip | null {
  const length = Math.hypot(direction.x, direction.z)
  if (length < 0.00001) return null
  for (let i = 0; i < 8; i++) {
    const distance = 0.36 + i * 0.08
    const x = start.x + (direction.x * distance) / length
    const z = start.z + (direction.z * distance) / length
    const height = terrain.floor({ x, z }, start.height, 1.92)
    if (height === null || height - start.height < 0.42) continue
    const end = { x, z, height }
    if (clearPull(terrain, start, end))
      return { start, end, elapsed: 0, duration: 0.46 + (height - start.height) * 0.22 }
  }
  return null
}

function smooth(value: number) {
  const t = Math.max(0, Math.min(1, value))
  return t * t * (3 - 2 * t)
}

export function pull(grip: Grip, p: Point, dt: number) {
  grip.elapsed += dt
  const { start, end } = grip
  const t = grip.elapsed / grip.duration
  // Catch, lift vertically, then move over the edge with feet clear.
  const forward = smooth((t - 0.65) / 0.35)
  p.x = start.x + (end.x - start.x) * forward
  p.z = start.z + (end.z - start.z) * forward
  return start.height + (end.height - start.height) * smooth((t - 0.1) / 0.55)
}
