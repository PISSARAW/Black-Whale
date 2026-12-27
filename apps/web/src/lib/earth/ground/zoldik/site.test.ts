import { Fog, PerspectiveCamera, Scene } from 'three'
import { expect, it, vi } from 'vitest'
import type { Eye } from '../render'
import { prepareSite } from '../shared'
async function visit(id: number) {
  const scene = new Scene()
  scene.fog = new Fog(0xffffff, 1, 100)
  const build = await prepareSite(id)
  const model = build!(scene, id, false)
  return { scene, model }
}
const names = [
  'padokia',
  'dentora',
  'kukuru',
  'estate',
  'testing-gate',
  'guards',
  'butlers',
  'residence',
  'cell',
  'isolation',
]
it.each(names.map((name, i) => ({ name, id: 34 + i })))(
  'opens $name on walkable ground',
  async ({ name, id }) => {
    const { scene, model } = await visit(id)
    const [x, z, yaw] = model.at
    expect(model.source).toBe('zoldik/' + name)
    expect(model.accepts({ x, z })).toBe(true)
    expect(model.accepts({ x: x + Math.sin(yaw) * 0.5, z: z + Math.cos(yaw) * 0.5 })).toBe(true)
    expect(model.accepts({ x: 200, z })).toBe(false)
    const camera = new PerspectiveCamera()
    camera.aspect = 0.46
    model.frame!(camera, {
      x,
      z,
      yaw,
      height: model.floor!({ x, z }) + 1.65,
      rain: true,
      night: true,
    } as Eye)
    expect(camera.projectionMatrix.elements.every(Number.isFinite)).toBe(true)
    model.dispose()
    expect(scene.children).toHaveLength(0)
  },
)
it('opens the two inner leaves at ground level, allows passage and closes behind the visitor', async () => {
  const { model, scene } = await visit(38)
  const camera = new PerspectiveCamera()
  let time = 0
  const clock = vi.spyOn(performance, 'now').mockImplementation(() => time)
  function advance(z: number, height = 1.65) {
    for (let i = 0; i < 15; i++) {
      time += 70
      model.frame!(camera, { x: 0, z, height, rain: false } as Eye)
    }
  }
  const threshold = { x: 0, z: 0 }
  try {
    expect(scene.getObjectsByProperty('name', 'gate-leaf')).toHaveLength(2)
    advance(-3, 50)
    expect(model.accepts(threshold)).toBe(false)
    advance(-3)
    expect(model.accepts(threshold)).toBe(true)
    expect(model.accepts({ x: 3, z: 0 })).toBe(false)
    for (let z = -38; z <= 77; z += 0.1) expect(model.accepts({ x: 0, z }), String(z)).toBe(true)
    advance(8)
    expect(model.accepts(threshold)).toBe(false)
    advance(3)
    expect(model.accepts(threshold)).toBe(true)
  } finally {
    clock.mockRestore()
    model.dispose()
  }
})
it('links the overlook to the district and the mountain road', async () => {
  const { model } = await visit(34)
  let y = model.floor!({ x: 0, z: -55 })
  for (let z = -55; z <= 47; z += 0.1) {
    const pos = { x: 0, z }
    expect(model.accepts(pos), String(z)).toBe(true)
    const next = model.floor!(pos)
    expect(Math.abs(next - y)).toBeLessThan(0.21)
    y = next
  }
  model.dispose()
})
