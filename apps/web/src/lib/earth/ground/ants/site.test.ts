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
  'survey mitene ngl rokario hass west east border beach nest clearing factory village nebaska tri-orb peijin palace esplanade stairs gungi range cave balsa doli aguilor ininge pata quen quant setl bilgai miera roto luonton mandai taba underground-lake clinic'.split(
    ' ',
  )
it.each(names.map((name, i) => ({ name, id: i < 21 ? i + 82 : i === 21 ? 130 : i + 110 })))(
  'lands at $name and releases the scenery',
  async ({ name, id }) => {
    const { scene, model } = await load(id)
    const [x, z, yaw] = model.at
    expect(model.source).toBe('chimera/' + name)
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
  [84, -20, 35],
  [89, -12, 16],
  [90, -17, 20],
  [94, -14, 20],
  [99, -55, 13],
  [100, -16, 19],
  [93, -24, 24],
  [87, -8, 26],
  [132, -8, 11],
  [134, -6, 6],
  [142, -26, 34],
  [147, -9, 10],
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
  [90, 0, -20],
  [91, 0, 16],
  [93, 9, 0],
  [94, 6, -6],
  [96, 0, 17],
  [98, 0, 23],
  [100, 8, 2],
  [101, 0, 0],
  [102, 0, 3],
  [130, 9, 10],
  [132, 5, 4],
  [134, 4.7, 0],
  [142, 3, 0],
  [146, 0, 4],
  [147, 4.1, 0],
])('blocks water, drops or solid objects at %i', async (id, x, z) => {
  const { model } = await load(id)
  expect(model.accepts({ x, z })).toBe(false)
  model.dispose()
})

it('reaches the upper landing after forty steps', async () => {
  const { model } = await load(100)
  expect(model.floor!({ x: 0, z: -5 })).toBe(0)
  expect(model.floor!({ x: 0, z: 4 })).toBe(4)
  expect(model.floor!({ x: 0, z: 13 })).toBe(8)
  model.dispose()
})
