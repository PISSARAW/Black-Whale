import { describe, expect, it } from 'vitest'
import { Scene, PerspectiveCamera } from 'three'
import { children } from './players'
import { createPlayer } from './thirdPerson'
import { actionFor, type Motion } from './childMotion'

const motion: Motion = { feet: 0, ground: 0, velocity: 0, airborne: false, grip: null }
const terrain = { obstructed: () => false, canRise: () => true, floor: () => 0 }
describe('child avatar', () => {
  it('uses the physical state before ground speed', () => {
    expect(actionFor(motion, 0, true)).toBe('idle')
    expect(actionFor(motion, 0.02, false)).toBe('walk')
    expect(actionFor(motion, 0.02, true)).toBe('run')
    const jump = { ...motion, airborne: true, velocity: 3 }
    expect(actionFor(jump, 0.02, true)).toBe('jump')
    const grip = {
      start: { x: 0, z: 0, height: 0 },
      end: { x: 0, z: -0.5, height: 1.55 },
      elapsed: 0.33,
      duration: 0.78,
    }
    expect(actionFor({ ...jump, grip }, 0.02, true)).toBe('climb')
  })
  it.each(children)('loads and releases the child model for %s', (id) => {
    const scene = new Scene()
    const source = new PerspectiveCamera()
    source.position.set(1, 1.62, 2)
    const player = createPlayer(scene, id)
    const frame = { time: 100, fast: false, motion, terrain }
    const result = player.frame(source, frame)
    expect(result.camera.position.z).toBeGreaterThan(5)
    expect(scene.children[0].name).toBe('meteor-city-' + id + '-child')
    expect(source.position.toArray()).toEqual([1, 1.62, 2])
    const wall = { ...terrain, obstructed: (p: { z: number }) => p.z >= 3.6 }
    const close = player.frame(source, { ...frame, time: 150, terrain: wall })
    expect(close.camera.position.z).toBeLessThan(3.6)
    expect(close.camera.position.z).toBeGreaterThan(2)
    player.dispose()
    expect(scene.children).toHaveLength(0)
  })
})
