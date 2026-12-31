import { PerspectiveCamera, Scene } from 'three'
import { expect, it } from 'vitest'
import { kurta } from './site'
import type { Original } from '../originals'
import { indoor } from '../exterior'
import { trailHeight } from '$lib/scenery/kurta/terrain'

function checkViewpoints(scene: Scene, site: Original, id: number) {
  const camera = new PerspectiveCamera()
  for (const stop of site.stops!) {
    expect(site.accepts(stop), stop.label[0]).toBe(true)
    const height = 1.65 + (site.floor?.(stop) ?? 0)
    expect(Number.isFinite(height)).toBe(true)
    const eye = { ...stop, height, walked: 0, roll: 0, pitch: 0, rain: false }
    site.frame!(camera, eye)
    expect(indoor(id, '', stop)).toBe(id === 131 || stop.x > 150)
    if (id === 65)
      expect(scene.getObjectByName('Nancha · architecture')!.parent!.visible).toBe(stop.x > 150)
    site.frame!(camera, { ...eye, height: 16 })
    if (id === 131) expect(scene.getObjectByName('Charpente')!.visible).toBe(false)
  }
}

function checkWalkability(scene: Scene, site: Original, id: number) {
  if (id === 63) {
    expect(scene.getObjectByName('Lukso · eau')).toBeDefined()
    for (let i = -35; i <= 36; i++) expect(site.accepts({ x: i / 10, z: 1 })).toBe(true)
    expect(site.accepts({ x: 0, z: 0 })).toBe(false)
  }
  if (id === 64) {
    for (let i = 0; i < 220; i++) {
      const p = { x: 0, z: i / 10 }
      expect(site.accepts(p)).toBe(true)
      expect(site.floor!(p)).toBe(trailHeight(p.x, p.z))
    }
    expect(site.accepts({ x: -1, z: -5 })).toBe(false)
  }
  if (id === 65) {
    expect(site.accepts({ x: 199.06, z: 0.61 })).toBe(false)
    expect(site.accepts({ x: 202.54, z: 1 })).toBe(false)
    expect(site.accepts({ x: 4.85, z: -6 })).toBe(false)
  }
  if (id === 131) expect(site.accepts({ x: 0, z: -0.85 })).toBe(false)
}

it.each([63, 64, 65, 131])('places every Kurta viewpoint on accessible ground at %i', (id) => {
  const scene = new Scene()
  const site = kurta(scene, id)
  try {
    checkViewpoints(scene, site, id)
    checkWalkability(scene, site, id)
  } finally {
    site.dispose()
  }
  expect(scene.getObjectByProperty('isMesh', true)).toBeUndefined()
})
