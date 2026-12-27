import type { Terrain } from './terrain'
import type { Point } from './walking'
import { findGrip, pull, type Grip } from './climbing'

export type Body = Point & { y: number }
const eye = 1.62
const stride = 0.075
const gravity = 9.81

export function createPedestrian(terrain: Terrain) {
  let feet = 0,
    ground = 0,
    velocity = 0
  let grip: Grip | null = null
  let holding = false

  function place(p: Body) {
    feet = terrain.floor(p, p.y - eye, 0.38) ?? p.y - eye
    ground = feet
    velocity = 0
    holding = false
    grip = null
    p.y = feet + eye
  }

  function jump(down: boolean) {
    if (down && !holding && !grip && feet === ground && velocity === 0) velocity = 4.5
    holding = down
    if (!down && grip && grip.elapsed < grip.duration * 0.65) grip = null
  }

  function attempt(p: Body, x: number, z: number) {
    const climbing = z >= 14 && z <= 46
    const airborne = velocity > 0 || feet - ground > 0.13
    const step = airborne ? 0.015 : climbing ? 0.64 : 0.36
    const level = terrain.floor({ x, z }, feet, step)
    if (level === null) return false
    p.x = x
    p.z = z
    ground = level
    if (ground > feet || (!airborne && feet - ground < 0.09)) feet = ground
    return true
  }

  function catchEdge(p: Body, delta: Point) {
    grip = findGrip(terrain, { x: p.x, z: p.z, height: feet }, delta)
    if (grip) velocity = 0
    return !!grip
  }

  function slide(p: Body, dx: number, dz: number) {
    if (!dx || !dz) return false
    return attempt(p, p.x + dx, p.z) || attempt(p, p.x, p.z + dz)
  }

  function move(p: Body, delta: Point) {
    if (grip) return
    const steps = Math.ceil(Math.hypot(delta.x, delta.z) / stride)
    const dx = delta.x / steps,
      dz = delta.z / steps
    for (let i = 0; i < steps; i++) {
      if (attempt(p, p.x + dx, p.z + dz)) continue
      if (holding && catchEdge(p, delta)) break
      if (!slide(p, dx, dz)) break
    }
  }

  function fly(p: Body, dt: number) {
    const next = feet + velocity * dt - 0.5 * gravity * dt * dt
    velocity -= gravity * dt
    if (next > feet && !terrain.canRise(p, feet, next)) {
      velocity = 0
      return
    }
    feet = Math.max(ground, next)
    if (feet === ground) velocity = 0
  }

  function settle(p: Body, dt: number): boolean {
    if (grip) {
      feet = pull(grip, p, dt)
      if (grip.elapsed >= grip.duration) {
        feet = ground = grip.end.height
        grip = null
      }
    } else if (feet > ground || velocity !== 0) fly(p, dt)
    const target = feet + eye
    p.y += (target - p.y) * (1 - Math.exp(-dt * 18))
    if (Math.abs(target - p.y) < 0.002) p.y = target
    return !!grip || velocity !== 0 || feet > ground || p.y !== target
  }
  return {
    place,
    move,
    settle,
    jump,
    get motion() {
      return { feet, ground, velocity, airborne: feet - ground > 0.1 || velocity > 0, grip }
    },
    get gripping() {
      return !!grip
    },
  }
}
