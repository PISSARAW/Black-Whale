import { expect, it } from 'vitest'
import { InstancedMesh, Scene, ShaderMaterial } from 'three'
import { catalogue } from '../../catalogue.server'
import { neighborhood } from './scenery'
import { profile } from './profiles'
import type { Eye } from '../render'

const ids = catalogue(null, true)
  .directory!.filter((e) => e.kind === 'city')
  .map((e) => Number(e.id.slice(3)))
it('covers every city outside York Shin without adding blocks to other places', () => {
  expect(ids).toHaveLength(28)
  for (let id = 1; id <= 196; id++)
    expect(!!profile(id), String(id)).toBe(ids.includes(id) && id !== 47)
})
it.each(ids.filter((id) => id !== 47))(
  'builds a finite, disposable skyline clear of the centre at %i',
  (id) => {
    const scene = new Scene()
    const c = profile(id)!
    const town = neighborhood(scene, id)!
    const root = scene.getObjectByName('city-blocks-' + id)!
    town.frame({ seconds: 20, darkness: 1 } as Eye)
    const batches = root.children.filter((m): m is InstancedMesh => m instanceof InstancedMesh)
    expect(batches.length).toBeLessThanOrEqual(7)
    const towers = batches.find((m) => m.material instanceof ShaderMaterial)!
    expect(towers.count).toBeGreaterThan(10)
    expect((towers.material as ShaderMaterial).uniforms.night!.value).toBe(1)
    for (const mesh of batches) expect(mesh.instanceMatrix.array.every(Number.isFinite)).toBe(true)
    for (let i = 0; i < towers.count; i++) {
      const m = towers.instanceMatrix.array,
        k = i * 16
      const x = Math.abs(m[k + 12]!) - m[k]! / 2,
        z = Math.abs(m[k + 14]!) - m[k + 10]! / 2
      if (x < c.clearX && z < c.clearZ) throw new Error('Building inside protected centre')
      if (id === 76) expect(m[k + 14]!).toBeLessThan(-48)
    }
    town.dispose()
    expect(scene.children).toHaveLength(0)
  },
)
