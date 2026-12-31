import { describe, expect, it } from 'vitest'
import { cameraClearance } from '../components/tour/cameraClearance'
import { horizontalLook, sceneWalk, viewValue } from '../components/tour/sceneDrive'
import { walkStep } from '../tour/navigation'
import type { Vec2, WallSegment } from '@black-whale/scene-kit/tour/types'
import { activeStick, CAMERA_DEFAULTS, cameraSettings, duelStride } from './drive'
import { createHeldDirection } from './moveSlot'

function travel(hz: number) {
  let velocity: Vec2 = [0, 0]
  let distance = 0
  for (let frame = 0; frame < hz; frame++) {
    const step = duelStride(velocity, frame < hz / 2 ? [5, 0] : [0, 0], 1 / hz)
    distance += step.movement[0]
    velocity = step.velocity
  }
  return distance
}

describe('Arena movement', () => {
  it('accelerates and brakes earlier without changing top speed', () => {
    expect(duelStride([0, 0], [4, 0], 0.02).velocity[0]).toBeGreaterThan(
      walkStep([0, 0], [4, 0], 0.02).velocity[0],
    )
    expect(duelStride([4, 0], [0, 0], 0.02).velocity[0]).toBeLessThan(
      walkStep([4, 0], [0, 0], 0.02).velocity[0],
    )
    expect(duelStride([4, 0], [4, 0], 1).movement).toEqual([4, 0])
    expect(travel(30)).toBeCloseTo(travel(144), 9)
  })
  it('ignores centre noise and uses a single direction for the walk and the jump', () => {
    expect(activeStick([0.08, 0.08])).toBeNull()
    const stick = activeStick([0.6, 0.8])
    const held = createHeldDirection()
    held.setStick(stick)
    const walk = sceneWalk({}, stick, true)
    expect(held.current()).toBe('forward')
    expect(held.vector(0)).toEqual([walk.strafe, -walk.advance])
    held.setStick([-1, 0])
    expect(held.vector(0, 'back')).toEqual([-1, 0])
    held.clear()
    expect(held.vector(0, 'back')).toEqual([0, 1])
  })
  it('keeps arrows for turning on tour and strafing during a duel', () => {
    expect(sceneWalk({ ArrowLeft: true }, null, false).moving).toBe(false)
    expect(sceneWalk({ ArrowLeft: true }, null, true).strafe).toBe(-1)
    const held = createHeldDirection()
    held.down('KeyZ')
    expect(held.current()).toBe('forward')
    held.setStick([0, -1])
    expect(held.current()).toBeNull()
    expect(held.vector(0)).toEqual([0, 0])
  })
})

describe('Arena camera', () => {
  it('validates stored options and respects reduced motion', () => {
    for (const raw of [null, 'null', '{', '{"free":"false","fov":"99"}'])
      expect(cameraSettings(raw)).toEqual(CAMERA_DEFAULTS)
    expect(cameraSettings('{"fov":120,"sensitivity":-5,"steady":true}')).toMatchObject({
      fov: 100,
      sensitivity: 0.25,
      steady: true,
    })
    expect(viewValue(62, 95, true)).toBe(62)
    expect(viewValue(72, 95, false)).toBe(95)
    expect(viewValue(80, undefined, false)).toBe(80)
  })
  it('discards accumulated motion when locked', () => {
    const turn = horizontalLook()
    expect(turn(0.6, false, 1)).toBe(0)
    expect(turn(0.8, true, 1)).toBe(0)
    expect(turn(0.7, false, 1)).toBe(0)
    expect(turn(0.6, false, 1)).toBe(1)
    expect(turn(-0.3, false, 0)).toBe(-0.3)
  })
  it('limits the shoulder offset at the nearest wall and permits an open doorway', () => {
    const wall = (z: number): WallSegment => ({ spaceId: 'test', start: [-1, z], end: [1, z] })
    expect(cameraClearance([0, 0], [0, 4], [wall(3), wall(1), wall(-1)])).toBeCloseTo(0.82 / 4)
    expect(cameraClearance([0, 0], [0, 4], [wall(-1), wall(5)])).toBe(1)
    expect(cameraClearance([0, 0], [2, 4], [wall(3)])).toBe(1)
  })
})
