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
const names = [
  'dolle',
  'cedar',
  'quiz',
  'kiriko',
  'zaban',
  'restaurant',
  'tunnel',
  'milsy',
  'visca',
  'mafutatsu',
  'trick-tower',
  'zevil',
  'hotel',
  'beeskafmarro',
  'diksakura',
]
it.each(names.map((name, i) => ({ name, id: i + 19 })))(
  'lands at $name and releases the scenery',
  async ({ name, id }) => {
    const { scene, model } = await load(id)
    const [x, z, yaw] = model.at
    expect(model.source).toBe('hunter-exam/' + name)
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
  [20, -34, 2],
  [23, -29, 18],
  [25, -36, 60],
  [30, -24, 36],
  [32, -21, 18],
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
  [19, 6, -25],
  [26, 12, 0],
  [28, 0, 0],
  [29, 0, 0],
  [30, 12, 0],
  [33, 2.7, 10],
])('blocks water, drops or solid objects at %i', async (id, x, z) => {
  const { model } = await load(id)
  expect(model.accepts({ x, z })).toBe(false)
  model.dispose()
})
