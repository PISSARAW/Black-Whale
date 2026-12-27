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
  'yorbian azian minbo kukanyu saherta begerosse ochima kakin jappon kotoritana egypersia yul lubo'.split(
    ' ',
  )
it.each(names.map((name, i) => ({ name, id: i + 1 })))(
  'lands at $name and releases the scenery',
  async ({ name, id }) => {
    const { scene, model } = await load(id)
    const [x, z, yaw] = model.at
    expect(model.source).toBe('world/' + name)
    expect(model.accepts({ x, z })).toBe(true)
    expect(model.accepts({ x: x + Math.sin(yaw) * 0.5, z: z + Math.cos(yaw) * 0.5 })).toBe(true)
    expect(model.accepts({ x: 99, z: 99 })).toBe(false)
    const height = model.floor!({ x, z }) + 1.65
    const camera = new PerspectiveCamera()
    camera.aspect = 0.46
    model.frame!(camera, { x, z, yaw, height, night: true, rain: true } as Eye)
    expect(camera.projectionMatrix.elements.every(Number.isFinite)).toBe(true)
    expect(scene.getObjectByProperty('isInstancedMesh', true)).toBeDefined()
    if (id <= 8) expect(model.stops?.[1]?.label[1]).toBe('Carte')
    for (const stop of model.stops ?? []) expect(model.accepts(stop)).toBe(true)
    model.dispose()
    expect(scene.children).toHaveLength(0)
  },
)

it.each([12, 12, 20, 36, 23, 12, 39, 19, 38, 43, 32, 23, 41].map((end, i) => ({ id: i + 1, end })))(
  'allows travel along the main route at $id',
  async ({ id, end }) => {
    const { model } = await load(id)
    for (let step = model.at[1] * 4; step <= end * 4; step++) {
      const at = { x: 0, z: step / 4 }
      expect(model.accepts(at), String(at.z)).toBe(true)
      expect(Number.isFinite(model.floor!(at))).toBe(true)
    }
    model.dispose()
  },
)
it.each([
  [1, 0, 13],
  [2, 4, -27],
  [3, 0, 21],
  [4, 10, 19],
  [5, 0, 36],
  [6, 0, 13],
  [7, 6, 0],
  [8, 0, 32],
  [9, 4, 3],
  [10, 4, 0],
  [11, 7, 0],
  [12, 0, 26],
  [13, -3, 12],
])('blocks solid objects and drops at %i', async (id, x, z) => {
  const { model } = await load(id)
  expect(model.accepts({ x, z })).toBe(false)
  model.dispose()
})
