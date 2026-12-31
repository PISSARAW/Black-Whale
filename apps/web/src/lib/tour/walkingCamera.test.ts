import { describe, expect, it } from 'vitest'
import { PerspectiveCamera } from 'three'
import { TourCameraFov } from '../components/tour/TourCameraPlacement'
import { ACCEL, FRICTION, SPRINT_SPEED, WALK_SPEED, walkStep } from './navigation'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import { easeWalkingGround, WalkingCamera } from './walkingCamera'

const frame = {
  delta: 0.1,
  seconds: 0,
  walked: 0,
  yaw: 0,
  amplitude: 1,
  speedScale: 1,
  enabled: true,
  covered: [0, -0.6] as Vec2,
}

describe('walk and lens', () => {
  it.each([20, 30, 60, 144])('integrates acceleration, braking, stairs and zoom at %i Hz', (hz) => {
    let v: Vec2 = [0, 0]
    let distance = 0
    let floor = 0
    const camera = new PerspectiveCamera(65)
    const lens = new TourCameraFov(camera)
    for (let i = 0; i < 2 * hz; i++) {
      const step = walkStep(v, [i < hz ? WALK_SPEED : 0, 0], 1 / hz)
      v = step.velocity
      distance += step.movement[0]
      if (i >= hz) continue
      floor = easeWalkingGround(floor, 0.2, 1 / hz)
      lens.update({ base: 65, delta: 1 / hz, enabled: true, sprint: 1 })
    }
    expect(v).toEqual([0, 0])
    expect(distance).toBeCloseTo(WALK_SPEED + (WALK_SPEED ** 2 / 2) * (1 / FRICTION - 1 / ACCEL), 9)
    expect(floor).toBeCloseTo(0.2 * (1 - 0.9 ** 60), 9)
    expect(camera.fov).toBeCloseTo(65 + 4 * (1 - Math.exp(-4)), 9)
  })

  it('keeps an adjusted walking pace at base FOV and opens fully at the matching sprint', () => {
    const head = new WalkingCamera()
    for (const speedScale of [0.5, 1, 2]) {
      const at = (speed: number) =>
        head.update({ ...frame, speedScale, covered: [speed * frame.delta * speedScale, 0] })
      expect(at(WALK_SPEED).sprint).toBeCloseTo(0)
      expect(at(SPRINT_SPEED).sprint).toBeCloseTo(1)
    }
  })

  it('settles when a wall stops all progress, even mid-stride', () => {
    const head = new WalkingCamera()
    head.update(frame)
    const stop = () => head.update({ ...frame, covered: [0, 0] })
    expect(stop().sprint).toBe(0)
    for (let i = 0; i < 12; i++) stop()
    expect(stop().bob.rise).toBeCloseTo(0, 6)
  })

  it('leans into a sidestep in camera space and leaves forward motion upright', () => {
    const roll = (yaw: number) => new WalkingCamera().update({ ...frame, yaw }).bob.roll
    expect(roll(0)).toBe(0)
    expect(roll(Math.PI / 2)).toBeLessThan(0)
    expect(roll(-Math.PI / 2)).toBeCloseTo(-roll(Math.PI / 2))
  })

  it('clears motion immediately for a cut or reduced motion and honours a changed lens', () => {
    const camera = new PerspectiveCamera(72)
    const lens = new TourCameraFov(camera)
    const head = new WalkingCamera()
    const { sprint } = head.update(frame)
    lens.update({ ...frame, base: 72, sprint })
    expect(camera.fov).toBeGreaterThan(72)
    lens.update({ ...frame, base: 62, sprint, enabled: false })
    expect(camera.fov).toBe(62)
    expect(head.update({ ...frame, enabled: false })).toEqual({
      sprint: 0,
      bob: { rise: 0, roll: 0 },
      breath: 0,
    })
    expect(head.update({ ...frame, covered: [0, 0] }).bob.rise).toBeCloseTo(0)
    lens.update({ ...frame, base: 69, sprint: 0 })
    expect(camera.fov).toBe(69)
  })

  it('respects disabled head motion and a zero duration frame', () => {
    const head = new WalkingCamera()
    expect(head.update({ ...frame, delta: 0 }).sprint).toBe(0)
    const still = head.update({ ...frame, amplitude: 0, seconds: 1 })
    expect(still.bob).toEqual({ rise: 0, roll: 0 })
    expect(still.breath).toBe(0)
    expect(walkStep([2, 0], [0, 0], 0).movement).toEqual([0, 0])
  })
})
