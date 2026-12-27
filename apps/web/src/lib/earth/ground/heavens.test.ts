import { describe, expect, it } from 'vitest'
import { InstancedMesh, LatheGeometry, Mesh, Scene } from 'three'
import { prepareSite } from './shared'

describe('Heavens Arena', () => {
  it.each([
    [44, ''],
    [46, ''],
    [45, 'outside'],
  ] as const)('shows the tower at %i %s', async (id, room) => {
    const scene = new Scene()
    const build = await prepareSite(id, room)
    const site = build!(scene, id, false)
    const [x, z] = site.at
    expect(site.accepts({ x, z })).toBe(true)
    expect(site.accepts({ x: 0, z: 0 })).toBe(false)
    let top = 0
    scene.traverse((o) => {
      if (o instanceof Mesh && o.geometry instanceof LatheGeometry) {
        o.geometry.computeBoundingBox()
        top = Math.max(top, o.geometry.boundingBox!.max.y)
      }
    })
    expect(top).toBe(991)
    site.dispose()
    expect(scene.children).toHaveLength(0)
  })
  it.each([
    [45, ''],
    [44, 'ring'],
    [46, 'ring'],
  ] as const)('opens the film set at %i %s', async (id, room) => {
    const scene = new Scene()
    const build = await prepareSite(id, room)
    const site = build!(scene, id, false)
    expect(site.source).toBe('hisoka-chrollo-master/arena')
    const [x, z] = site.at
    expect(site.accepts({ x, z })).toBe(true)
    expect(site.accepts({ x: 0, z: 4 })).toBe(false)
    expect(
      scene.children[0]!.getObjectsByProperty('isInstancedMesh', true).some(
        (o) => o instanceof InstancedMesh && o.count > 0,
      ),
    ).toBe(true)
    site.dispose()
    expect(scene.children).toHaveLength(0)
  })
})
