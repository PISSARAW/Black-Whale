import { expect, it } from 'vitest'
import { Fog, Scene, PerspectiveCamera } from 'three'
import { prepareSite } from '../shared'
import type { Eye } from '../render'
import { indoor } from '../exterior'

it.each(Array.from({ length: 33 }, (_, i) => 153 + i))(
  'opens, walks and disposes atlas site %i',
  async (id) => {
    const scene = new Scene()
    scene.fog = new Fog(0xffffff, 1, 100)
    const build = await prepareSite(id)
    const view = build!(scene, id, false)
    const [x, z, yaw] = view.at
    expect(view.source.startsWith(id < 170 ? 'atlas/' : 'adaptations/')).toBe(true)
    for (let i = 0; i < 20; i++) expect(view.accepts({ x, z: z + i / 10 })).toBe(true)
    expect(view.accepts({ x: 100, z: 100 })).toBe(false)
    const camera = new PerspectiveCamera()
    camera.aspect = 0.46
    view.frame!(camera, { x, z, yaw, height: 1.65, night: true, rain: true } as Eye)
    expect(camera.projectionMatrix.elements.every(Number.isFinite)).toBe(true)
    expect(scene.getObjectByProperty('isInstancedMesh', true)).toBeDefined()
    view.dispose()
    expect(scene.children).toHaveLength(0)
  },
)
it.each([
  [154, 0, 4],
  [155, 4, 0],
  [158, 0, 5],
  [162, 0, 8],
  [163, 0, 7],
  [166, 0, 5],
  [171, 3, 0],
  [172, 4, 1],
  [174, 0, 7],
  [184, 0, 10],
  [185, 0, 5],
])('blocks furniture and edges at %i', async (id, x, z) => {
  const build = await prepareSite(id)
  const view = build!(new Scene(), id, false)
  expect(view.accepts({ x, z })).toBe(false)
  view.dispose()
})
it('shelters the restaurant off Tsubashi Street', () => {
  expect(indoor(153, '', { x: 0, z: -5 })).toBe(false)
  expect(indoor(153, '', { x: 0, z: 7 })).toBe(true)
})
