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
  'mobius dark-continent agency basement hoihoi boundary relay new-continent gate pap forest labyrinth hellbell minbo metallion'.split(
    ' ',
  )
it.each(names.map((name, i) => ({ name, id: i < 5 ? i + 109 : i + 113 })))(
  'lands at $name and releases the scenery',
  async ({ name, id }) => {
    const { scene, model } = await load(id)
    const [x, z, yaw] = model.at
    expect(model.source).toBe('expedition/' + name)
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
  [111, -35, 7],
  [112, -23, 27],
  [113, -15, 16],
  [118, -10, 9],
  [119, -32, 13],
  [120, -6, 36],
  [121, -28, 9],
  [122, -22, 13],
  [123, -21, 34],
  [126, -12, 3],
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
  [109, 0, -28],
  [111, 0, 23],
  [112, 5.72, 0],
  [113, 5, 12],
  [118, 0, 11],
  [119, 10, 9],
  [120, 0, -10],
  [121, 0, 12],
  [125, 4, 0],
  [126, 0, 5],
  [127, 0, 6],
])('blocks water, drops or solid objects at %i', async (id, x, z) => {
  const { model } = await load(id)
  expect(model.accepts({ x, z })).toBe(false)
  model.dispose()
})

it('keeps the existing festival visit on the departure quay', async () => {
  const { model, scene } = await load(114)
  expect(model.source).toBe('tour/kakin-departure-festival')
  for (const stop of model.stops!) expect(model.accepts(stop)).toBe(true)
  expect(scene.getObjectByName('departure-sky')).toBeDefined()
  model.dispose()
  expect(scene.getObjectByName('departure-sky')).toBeUndefined()
}, 30000)
it('can walk the winding path across the marsh', async () => {
  const { model } = await load(125)
  for (let z = -39; z < 39; z += 0.1)
    expect(model.accepts({ x: Math.sin(z * 0.14) * 2, z })).toBe(true)
  model.dispose()
})
it('connects the entrance to the sanctuary through all 81 cells', async () => {
  const { model } = await load(124)
  const seen = new Set<string>()
  const queue = [[0, -42] as const] as (readonly [number, number])[]
  for (const [x, z] of queue) {
    const key = x + ',' + z
    if (seen.has(key) || !model.accepts({ x, z })) continue
    seen.add(key)
    queue.push([x + 1, z], [x - 1, z], [x, z + 1], [x, z - 1])
  }
  expect(seen.has('0,29')).toBe(true)
  for (let x = -24; x <= 24; x += 6)
    for (let z = -24; z <= 24; z += 6) expect(seen.has(x + ',' + z)).toBe(true)
  model.dispose()
})

it.each([119, 124])('centres the flyover without moving the visitor at %i', async (id) => {
  const { model } = await load(id)
  const camera = new PerspectiveCamera()
  camera.position.set(0, 60, model.at[1])
  model.frame!(camera, { height: 60 } as Eye)
  expect(camera.position.z).toBe(-6)
  camera.position.set(0, 1.65, model.at[1])
  model.frame!(camera, { height: 1.65 } as Eye)
  expect(camera.position.z).toBe(model.at[1])
  model.dispose()
})
