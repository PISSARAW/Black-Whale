import { expect, it } from 'vitest'
import { Group, InstancedMesh } from 'three'
import { conditions, approachLevel } from './daylight'
import { elevation, valley } from './valley'
import { nearby } from './nearby'
import { Scenery } from './whale/shapes'
import type { Eye } from './render'
import { commute } from './york/commute'

it('keeps the valley outside the pedestrian surface with upward normals', () => {
  const mesh = valley(5)
  const normals = mesh.geometry.getAttribute('normal')
  let min = 1
  for (let i = 0; i < normals.count; i++) min = Math.min(min, normals.getY(i))
  expect(min).toBeGreaterThan(0)
  expect(elevation(50, 0, 5).y).toBeLessThan(0)
  expect(elevation(105 + 24 * Math.sin(5), 0, 5).water).toBe(true)
  mesh.geometry.dispose()
  mesh.material.dispose()
})
it('loads one nearby batch per frame and releases distant batches', () => {
  const root = new Group(),
    source = new Scenery()
  for (const x of [1, 34, 205])
    source.add('box', [x, 1, 1], { size: [0.3, 0.3, 0.3], color: 0x123456 })
  source.add('box', [1, 3, 1], { size: [12, 4, 4], color: 0xffffff })
  const update = nearby(root, source)
  expect(source.parts.box).toHaveLength(1)
  const eye = { x: 1, z: 1, height: 2 } as Eye
  update(eye)
  expect(root.children).toHaveLength(1)
  update(eye)
  expect(root.children).toHaveLength(2)
  update({ ...eye, x: 205 })
  expect(root.children).toHaveLength(1)
  update({ ...eye, x: 405 })
  expect(root.children).toHaveLength(0)
})
it('respects manual overrides and eases through twilight', () => {
  const settings = { auto: true, night: false, rain: false }
  expect([0, 45, 90, 180].map((t) => conditions(t, 47, settings).darkness)).toEqual([
    0,
    expect.closeTo(0.5),
    1,
    0,
  ])
  expect(conditions(90, 47, { ...settings, auto: false, rain: true })).toMatchObject({
    darkness: 0,
    mist: 1,
  })
})
it('reverses an interrupted flight and settles exactly', () => {
  let zoom = 28
  for (const goal of [100, 22]) {
    for (let i = 0; i < 150; i++) {
      const next = approachLevel(zoom, goal, 1 / 60)
      expect(Math.abs(next - zoom)).toBeLessThan(1.59)
      zoom = next
    }
    expect(zoom).toBe(goal)
  }
})
it('moves the avenue traffic without reallocating its batch', () => {
  const root = new Group(),
    frame = commute(root)
  frame(0, 0)
  const mesh = root.children[0] as InstancedMesh
  const initial = mesh.instanceMatrix.array.slice()
  frame(1, 1)
  expect(mesh.instanceMatrix.array).not.toEqual(initial)
  expect(mesh.count).toBeLessThanOrEqual(mesh.instanceMatrix.count)
  expect(mesh.instanceMatrix.array.every(Number.isFinite)).toBe(true)
})

import { resolution } from './resolution'
it('limits pixel cost in flight and restores detail on landing', () => {
  const view = (level: number) => resolution(1920, 1080, { level, ratio: 2 })
  const [a, b] = view(31),
    [w, h] = view(100)
  expect(a * b).toBeLessThan(902000)
  expect(w * h).toBeGreaterThan(a * b)
  expect(w / h).toBeCloseTo(1920 / 1080, 2)
})

it('reduces software rendering cost without changing the viewport aspect ratio', () => {
  const size = (level: number) => resolution(1280, 720, { level, ratio: 1, cpu: true })
  const [a, b] = size(31)
  const [w, h] = size(100)
  expect(a * b).toBeLessThanOrEqual(91000)
  expect(w * h).toBeGreaterThan(a * b)
  expect(w * h).toBeLessThanOrEqual(181000)
  expect(w / h).toBeCloseTo(1280 / 720, 2)
  expect(resolution(1280, 720, { level: 100, ratio: 1 })).toEqual([1280, 720])
})
