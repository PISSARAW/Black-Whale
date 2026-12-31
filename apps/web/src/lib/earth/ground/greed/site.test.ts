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
const names =
  'shore start antokiba rubicuta masadora badlands village dorias aiai bunzen soufrabi lighthouse port elena limeiro castle'.split(
    ' ',
  )
it.each(names.map((name, i) => ({ name, id: i + 66 })))(
  'lands at $name and releases the scenery',
  async ({ name, id }) => {
    const { scene, model } = await load(id)
    const [x, z, yaw] = model.at
    expect(model.source).toBe('greed-island/' + name)
    expect(model.accepts({ x, z })).toBe(true)
    expect(model.accepts({ x: x + Math.sin(yaw) * 0.5, z: z + Math.cos(yaw) * 0.5 })).toBe(true)
    expect(model.accepts({ x: 99, z: 99 })).toBe(false)
    const height = model.floor!({ x, z }) + 1.65
    const camera = new PerspectiveCamera()
    camera.aspect = 0.46
    model.frame!(camera, { x, z, yaw, height, night: true, rain: true } as Eye)
    expect(camera.projectionMatrix.elements.every(Number.isFinite)).toBe(true)
    expect(scene.getObjectByProperty('isMesh', true)).toBeDefined()
    expect(Number.isFinite(height)).toBe(true)
    for (let i = 1; i <= 30; i++) {
      const at = { x: x + (Math.sin(yaw) * i) / 10, z: z + (Math.cos(yaw) * i) / 10 }
      expect(model.accepts(at)).toBe(true)
    }
    for (const stop of model.stops ?? []) expect(model.accepts(stop)).toBe(true)
    model.dispose()
    expect(scene.children).toHaveLength(0)
  },
)

it.each([
  [67, 2],
  [77, 2],
  [79, 2],
  [81, 3],
])('allows each viewpoint at %i', async (id, count) => {
  const { model } = await load(id)
  expect(model.stops).toHaveLength(count)
  for (const stop of model.stops!) {
    expect(model.accepts(stop), stop.label[0]).toBe(true)
    expect(
      model.accepts({ x: stop.x + 0.3 * Math.sin(stop.yaw), z: stop.z + 0.3 * Math.cos(stop.yaw) }),
      stop.label[0],
    ).toBe(true)
  }
  model.dispose()
})
it.each([
  { id: 67, u: 3.48, start: 4, end: 16, scale: 2.3 },
  { id: 81, u: 0, start: 2.6, end: 14, scale: 2.6 },
])('connects the stair landings at $id', async ({ id, u, start, end, scale }) => {
  const { model } = await load(id)
  const x = u * scale
  let last = model.floor!({ x, z: start * scale })
  for (let z = start * scale; z < end * scale; z += 0.1) {
    expect(model.accepts({ x, z }), String(z)).toBe(true)
    const y = model.floor!({ x, z })
    expect(Math.abs(y - last), String(z)).toBeLessThan(0.21)
    last = y
  }
  model.dispose()
})
it.each([
  [66, 0, 12],
  [76, 0, 9],
  [77, 0, 0],
  [78, 18, 0],
  [81, 6, 25],
])('blocks water, walls or falls at %i', async (id, x, z) => {
  const { model } = await load(id)
  expect(model.accepts({ x, z })).toBe(false)
  model.dispose()
})
it('switches between the shoreline and the regional relief without changing the walking position', async () => {
  const { model, scene } = await load(66)
  const [x, z, yaw] = model.at
  const camera = new PerspectiveCamera()
  for (const height of [55, 4, 55]) {
    camera.position.set(x, height, z)
    model.frame!(camera, { x, z, yaw, height } as Eye)
    const shore = scene.getObjectByName('Rivage abordé par la Brigade fantôme')
    expect(shore?.visible).toBe(height === 4)
    expect(camera.position.x).toBe(height === 4 ? x : 0)
  }
  model.dispose()
})
