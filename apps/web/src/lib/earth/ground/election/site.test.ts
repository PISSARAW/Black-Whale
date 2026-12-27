import { expect, it } from 'vitest'
import { Scene, PerspectiveCamera, Fog } from 'three'
import { prepareSite } from '../shared'
import type { Eye } from '../render'
async function load(id: number) {
  const scene = new Scene()
  scene.fog = new Fog(0xffffff, 1, 100)
  const build = await prepareSite(id)
  const model = build!(scene, id, false)
  return { scene, model }
}
const names = 'swardani election hospital parasta airport world-tree'.split(' ')
it.each(names.map((name, i) => ({ name, id: i + 103 })))(
  'lands at $name and releases the scenery',
  async ({ name, id }) => {
    const { scene, model } = await load(id)
    const [x, z, yaw] = model.at
    expect(model.source).toBe('election/' + name)
    expect(model.accepts({ x, z })).toBe(true)
    expect(model.accepts({ x: x + Math.sin(yaw) * 0.5, z: z + Math.cos(yaw) * 0.5 })).toBe(true)
    expect(model.accepts({ x: 99, z: 99 })).toBe(false)
    const height = model.floor!({ x, z }) + 1.65
    const camera = new PerspectiveCamera()
    camera.aspect = 0.46
    model.frame!(camera, { x, z, yaw, height, night: true, rain: true } as Eye)
    expect(camera.projectionMatrix.elements.every(Number.isFinite)).toBe(true)
    expect(scene.getObjectByProperty('isInstancedMesh', true)).toBeDefined()
    model.dispose()
    expect(scene.children).toHaveLength(0)
  },
)
it.each([
  [103, -32, 15],
  [104, -16, 10],
  [105, -3.3, 0],
  [106, -44, 17],
  [108, -188, -103],
])('allows passage through site %i', async (id, start, end) => {
  const { model } = await load(id)
  let h = model.floor!({ x: 0, z: start })
  for (let z = start; z < end; z += 0.1) {
    const pos = { x: 0, z }
    expect(model.accepts(pos), String(z)).toBe(true)
    const next = model.floor!(pos)
    expect(Math.abs(next - h)).toBeLessThan(0.21)
    h = next
  }
  model.dispose()
})
it.each([
  [103, 0, 32],
  [104, 4, 0],
  [105, 0, 2],
  [107, 6, 5],
  [108, 0, 0],
  [108, 0, -89],
])('blocks water, drops or solid objects at %i', async (id, x, z) => {
  const { model } = await load(id)
  expect(model.accepts({ x, z })).toBe(false)
  model.dispose()
})

it.each([103, 106, 107, 108])('places every stop on walkable ground at %i', async (id) => {
  const { model } = await load(id)
  const stops = model.stops!
  expect(stops.map(({ x, z }) => model.floor!({ x, z }))).toEqual(
    id === 108 ? [310, 0, 500, 1784] : [0, 0],
  )
  for (const stop of stops) expect(model.accepts(stop)).toBe(true)
  model.dispose()
})
