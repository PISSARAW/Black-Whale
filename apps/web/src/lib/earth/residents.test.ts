import { it, expect } from 'vitest'
import { Scene, InstancedMesh } from 'three'
import { routine } from './ground/market/routine'
import { marketSite } from './ground/market/site'
import { giveWay } from './ground/market/personal'
it('walks a closed loop past every shop without crossing obstacles or other shoppers', () => {
  const model = marketSite(new Scene(), 47)
  for (let t = 0; t < 72; t += 0.125) {
    const p = routine(t, 0),
      q = routine(t + 0.125, 0)
    expect(model.accepts(p)).toBe(true)
    expect(Math.hypot(q.x - p.x, q.z - p.z)).toBeLessThan(0.17)
    for (let i = 1; i < 6; i++) {
      const a = routine(t, i)
      if (Math.hypot(p.x - a.x, p.z - a.z) < 2) throw Error('Crowd collision')
    }
    const eye = { ...p }
    if (giveWay(p, eye)) expect(Math.hypot(p.x - eye.x, p.z - eye.z)).toBeGreaterThanOrEqual(0.62)
    expect(model.accepts(p)).toBe(true)
  }
  expect(routine(72, 0).z).toBeCloseTo(routine(0, 0).z)
  model.dispose()
})
it('shares one mesh, respects activity and pauses, and detaches the crowd', () => {
  const scene = new Scene(),
    model = marketSite(scene, 47)
  const mesh = scene.getObjectByName('market-residents') as InstancedMesh
  const eye = { x: 0, z: -17, marketSeconds: 1 }
  model.frame(null, { ...eye, marketActivity: false })
  expect(mesh.visible).toBe(false)
  model.frame(null, eye)
  expect(mesh.visible).toBe(true)
  const start = mesh.instanceMatrix.array.slice(0, 16)
  model.frame(null, eye)
  expect(mesh.instanceMatrix.array.slice(0, 16)).toEqual(start)
  model.frame(null, { ...eye, marketSeconds: 6 })
  expect(mesh.instanceMatrix.array.slice(0, 16)).not.toEqual(start)
  model.dispose()
  expect(mesh.parent).toBeNull()
})
