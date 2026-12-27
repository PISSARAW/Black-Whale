import { expect, it } from 'vitest'
import { Scene, PerspectiveCamera, Group } from 'three'
import { surface, strides, footfalls, contact, type Impact, type ListenerFrame } from './footfalls'
import { levelAt } from './soundscape'

it('distinguishes the trail and clearing from leaf litter, scrap from gravel and wood from stone', () => {
  expect(surface('city', { x: 0, z: 53 }, 0)).toBe('soil')
  expect(surface('city', { x: 6, z: 53 }, 0)).toBe('leaves')
  expect(surface('city', { x: 2, z: 79 }, 0)).toBe('soil')
  expect(surface('city', { x: 0, z: 22 }, 0)).toBe('gravel')
  expect(surface('city', { x: 6, z: 22 }, 2)).toBe('metal')
  expect(surface('city', { x: 0, z: -39 }, 0)).toBe('stone')
  expect(surface('auditorium', { x: 0, z: 0 }, 0)).toBe('wood')
})
it('sounds once per planted foot, silences jumps and climbing, and emphasizes landing', () => {
  const walk = { action: 'walk' as const, ground: 0, cycle: 0.48 }
  const next = { ...walk, cycle: 0.51 }
  const air = { ...walk, action: 'jump' as const }
  const climb = { ...walk, action: 'climb' as const }
  expect(contact(undefined, walk)).toBe(0)
  expect(contact(walk, air)).toBe(0)
  expect(contact(air, climb)).toBe(0)
  expect(contact(walk, next)).toBeGreaterThan(0)
  expect(contact(next, next)).toBe(0)
  expect(contact(climb, next)).toBeGreaterThan(contact(walk, next))
  expect(contact(walk, { ...next, action: 'run' })).toBeGreaterThan(contact(walk, next))
})
it('tracks the first person walker and each child separately and never doubles an embodied player', () => {
  const scene = new Scene(),
    camera = new PerspectiveCamera(),
    child = new Group()
  const steps = footfalls(scene)
  const v: ListenerFrame = {
    area: 'city',
    place: 'foret',
    camera,
    fast: false,
    motion: { feet: 0, ground: 0, airborne: false, velocity: 0, grip: null },
  }
  const hits: Impact[] = []
  const tick = () => steps.update(v, (event) => hits.push(event))
  camera.position.set(0, 1.62, 55)
  child.position.set(5, 0, 55)
  scene.add(child)
  strides.set(child, { action: 'walk', ground: 0, cycle: 0.4 })
  tick()
  camera.position.z++
  strides.set(child, { action: 'walk', ground: 0, cycle: 0.6 })
  tick()
  expect(hits.map((h) => h.kind)).toEqual(['soil', 'leaves'])
  steps.reset()
  v.player = child
  tick()
  camera.position.z++
  strides.set(child, { action: 'run', ground: 0, cycle: 1.1 })
  tick()
  expect(hits).toHaveLength(3)
  expect(hits[2].at.x).toBeCloseTo(4.88)
})
it('attenuates sounds and fades them to silence at range', () => {
  expect(levelAt(2, 12)).toBeGreaterThan(levelAt(7, 12))
  expect(levelAt(11, 12)).toBeLessThan(levelAt(7, 12))
  expect(levelAt(12, 12)).toBe(0)
})
