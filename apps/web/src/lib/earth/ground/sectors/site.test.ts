import { seedId } from '../../terrain'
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
const names = 'ai brion coast hellbell landing mobius pap sea wild wood zobae'.split(' ')
function sectorId(key: string) {
  return Number(seedId('sector-' + key).slice(3))
}
it.each(names)('lands at %s and releases the scenery', async (name) => {
  const id = sectorId(name)
  const { scene, model } = await load(id)
  const [x, z, yaw] = model.at
  expect(model.source).toBe('sector/' + name)
  expect(model.accepts({ x, z })).toBe(true)
  expect(model.accepts({ x: x + Math.sin(yaw) * 0.5, z: z + Math.cos(yaw) * 0.5 })).toBe(true)
  expect(model.accepts({ x: 99, z: 99 })).toBe(false)
  const height = model.floor!({ x, z }) + 1.65
  const camera = new PerspectiveCamera()
  camera.aspect = 0.46
  model.frame!(camera, { x, z, yaw, height, night: true, rain: true } as Eye)
  expect(camera.projectionMatrix.elements.every(Number.isFinite)).toBe(true)
  expect(scene.getObjectByProperty('isInstancedMesh', true)).toBeDefined()
  for (const stop of model.stops ?? []) expect(model.accepts(stop)).toBe(true)
  model.dispose()
  expect(scene.children).toHaveLength(0)
})
it.each([
  ['coast', -42, 42],
  ['landing', -34, 42],
  ['wood', -35, 35],
  ['wild', -22, 22],
  ['hellbell', -38, 38],
  ['pap', -36, 36],
  ['sea', -12, 11],
  ['ai', -15, 8],
  ['zobae', -24, 22],
] as const)('has a continuous footpath through %s', async (name, start, end) => {
  const { model } = await load(sectorId(name))
  let last = model.floor!({ x: 0, z: start })
  for (let i = start * 10; i <= end * 10; i++) {
    const at = { x: 0, z: i / 10 }
    expect(model.accepts(at), String(at.z)).toBe(true)
    const y = model.floor!(at)
    expect(Math.abs(y - last)).toBeLessThan(0.21)
    last = y
  }
  model.dispose()
})
it('connects the court to the exterior through alternating openings', async () => {
  const { model } = await load(sectorId('brion'))
  const path = [{ x: 0, z: -6 }]
  const visited = new Set<string>()
  for (const { x, z } of path) {
    for (const next of [
      { x: x + 1, z },
      { x: x - 1, z },
      { x, z: z + 1 },
      { x, z: z - 1 },
    ]) {
      const key = next.x + ',' + next.z
      if (visited.has(key) || !model.accepts(next)) continue
      visited.add(key)
      path.push(next)
    }
  }
  expect(visited.has('4,-31')).toBe(true)
  expect(visited.has('0,10')).toBe(false)
  model.dispose()
})
