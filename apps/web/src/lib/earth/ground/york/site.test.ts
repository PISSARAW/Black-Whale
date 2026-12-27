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
  'york-shin southernpiece cemetery vault market saloma continental motoba bayloke beitacle lingon gordeau hideout nostrade dayroad'.split(
    ' ',
  )
it.each(names.map((name, i) => ({ name, id: i < 13 ? i + 47 : i + 115 })))(
  'lands at $name and releases the scenery',
  async ({ name, id }) => {
    const { scene, model } = await load(id)
    const [x, z, yaw] = model.at
    expect(model.source).toBe('york-shin/' + name)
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
  [47, -68, 40],
  [53, -26, 40],
  [51, -33, 19],
  [58, -23, 15],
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
  [54, 0, 56],
  [55, 0, 12],
  [56, 0, -9],
  [57, 4, 2],
  [59, 0, 10],
  [128, 0, 13],
  [129, 0, 7],
])('blocks water, drops or solid objects at %i', async (id, x, z) => {
  const { model } = await load(id)
  expect(model.accepts({ x, z })).toBe(false)
  model.dispose()
})

it.each(['preview-market', 'castor', 'lipa', 'tarsetol', 'battera'])(
  'opens all stops at %s',
  async (name) => {
    const id = 148 + ['preview-market', 'castor', 'lipa', 'tarsetol', 'battera'].indexOf(name)
    const { scene, model } = await load(id)
    expect(model.source).toBe('york-shin/' + name)
    expect(model.stops).toHaveLength(id === 152 ? 4 : 2)
    for (const stop of model.stops!) {
      expect(model.accepts(stop), stop.label[0]).toBe(true)
      expect(model.accepts({ ...stop, z: stop.z + 0.5 })).toBe(true)
    }
    model.dispose()
    expect(scene.children).toHaveLength(0)
  },
)
it('keeps visitors on the causeway and outside the 32 console desks', async () => {
  const { model } = await load(152)
  expect(model.accepts({ x: 4, z: -35 })).toBe(false)
  for (let z = -45; z < 14; z++) expect(model.accepts({ x: 0, z })).toBe(true)
  for (const s of [-1, 1])
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++)
        expect(model.accepts({ x: 260 + s * (2.2 + i * 2.22), z: -5 + j * 4.55 })).toBe(false)
  model.dispose()
})
