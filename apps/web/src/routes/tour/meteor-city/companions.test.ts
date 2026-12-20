import { expect, it } from 'vitest'
import { PerspectiveCamera } from 'three'
import { companion, snapshot, type Leader } from './companions'

function setup() {
  const camera = new PerspectiveCamera()
  const terrain = { floor: () => 0, canRise: () => true, obstructed: () => false }
  const leader: Leader = {
    camera,
    terrain,
    time: 100,
    fast: false,
    motion: { feet: 0, ground: 0, airborne: false, velocity: 0, grip: null },
  }
  const child = companion({ x: 0, z: 0 }, 0)
  function tick(time: number, z: number) {
    camera.position.z = z
    leader.time = time
    return child.advance(snapshot(leader), terrain, [camera.position])
  }
  return { leader, tick, child }
}

it('replays the run, jump, grip and landing with their original heights and timing', () => {
  const { tick, leader } = setup()
  tick(100, 0)
  leader.fast = true
  tick(300, 1)
  Object.assign(leader.motion, { airborne: true, feet: 0.8, velocity: 2 })
  tick(500, 2)
  const grip = {
    start: { x: 0, z: 2, height: 0.8 },
    end: { x: 0, z: 3, height: 2 },
    elapsed: 0.1,
    duration: 0.65,
  }
  leader.motion.grip = grip
  expect(tick(700, 2.1).action).toBe('run')
  grip.elapsed = 0.5
  tick(780, 2.4)
  expect(tick(940, 2.8)).toMatchObject({ action: 'jump', motion: { feet: 0.8 } })
  Object.assign(leader.motion, { airborne: false, grip: null, feet: 2, ground: 2, velocity: 0 })
  expect(tick(1080, 3)).toMatchObject({ action: 'climb', motion: { grip: { elapsed: 0.1 } } })
  expect(tick(1780, 5).motion.feet).toBe(2)
})
it('regroups on the new floor at a doorway and keeps companions apart', () => {
  const { leader, child, tick } = setup()
  tick(100, 0)
  child.reset()
  const first = tick(200, 100)
  const other = companion(first, 1)
  other.reset()
  const second = other.advance(snapshot(leader), leader.terrain, [leader.camera.position, first])
  expect(Math.abs(first.z - 100)).toBeLessThan(2)
  expect(Math.hypot(first.x - second.x, first.z - second.z)).toBeGreaterThan(0.78)
  expect(second.action).toBe('idle')
})
