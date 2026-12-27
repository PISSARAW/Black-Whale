import { expect, it } from 'vitest'
import { BoxGeometry, InstancedMesh, Matrix4, MeshStandardMaterial, Scene } from 'three'
import { catalogue } from '../../catalogue.server'
import { isCity } from '../neighborhood/profiles'
import { streetBlocks } from './blocks'
import { pedestrians } from './pedestrians'
import type { Eye } from '../render'
it('uses street surfaces for every catalogue city', () => {
  const cities = catalogue(null, true).directory!.filter((e) => e.kind === 'city')
  expect(cities).toHaveLength(28)
  for (const city of cities) expect(isCity(Number(city.id.slice(3))), city.id).toBe(true)
})
it('records transformed buildings but excludes suspended signs and paving', () => {
  const scene = new Scene()
  const boxes = new InstancedMesh(new BoxGeometry(), new MeshStandardMaterial(), 3)
  boxes.position.x = 5
  boxes.setMatrixAt(0, new Matrix4().makeScale(3, 8, 2).setPosition(0, 4, 0))
  boxes.setMatrixAt(1, new Matrix4().makeScale(4, 2, 2).setPosition(4, 5, 0))
  boxes.setMatrixAt(2, new Matrix4().makeScale(20, 0.1, 20))
  scene.add(boxes)
  const map = streetBlocks(scene)
  const pixels = map.image.data
  if (!pixels) throw new Error('Missing street block texture data')
  const row = 256 * 512 + 256
  expect(pixels[row + 20]).toBe(48)
  expect(pixels[row + 36]).toBe(0)
  expect(pixels[row]).toBe(0)
  map.dispose()
  boxes.dispose()
  boxes.geometry.dispose()
  boxes.material.dispose()
})
it('keeps animated pedestrians and their shadows on the local floor and releases both batches', () => {
  const scene = new Scene()
  const path = { x: 2, z: 3, dx: 0, dz: 9, phase: 0 }
  const people = pedestrians(scene, [path, path], {
    at: [0, 0, 0],
    extent: 100,
    source: 'street',
    accepts: () => true,
    floor: () => 2,
    dispose: () => {},
  })
  const eye = { x: 0, z: 0, height: 3.65, seconds: 0 } as Eye
  people.frame(eye)
  const bodies = scene.children[0] as InstancedMesh
  const shadows = scene.children[1] as InstancedMesh
  expect(shadows.count).toBe(2)
  expect(shadows.instanceMatrix.array[13]).toBeCloseTo(2.045)
  expect(bodies.count).toBeLessThanOrEqual(bodies.instanceMatrix.count)
  const first = bodies.instanceMatrix.array.slice()
  people.frame({ ...eye, seconds: 1 })
  expect(bodies.instanceMatrix.array).not.toEqual(first)
  expect(bodies.instanceMatrix.array.every(Number.isFinite)).toBe(true)
  people.frame({ ...eye, inside: true })
  expect(bodies.count + shadows.count).toBe(0)
  people.dispose()
  expect(scene.children).toHaveLength(0)
})

import { joinery } from './joinery'
import { silhouette } from './silhouette'

it('fits trim to upper windows while leaving vehicle windscreens and walls alone', () => {
  const scene = new Scene()
  const panes = new InstancedMesh(
    new BoxGeometry(),
    new MeshStandardMaterial({ color: 0x436a79 }),
    3,
  )
  panes.setMatrixAt(0, new Matrix4().makeScale(2.73, 1.36, 0.1).setPosition(0, 2.27, -2.52))
  panes.setMatrixAt(1, new Matrix4().makeScale(6, 4, 8).setPosition(0, 2, 9))
  panes.setMatrixAt(2, new Matrix4().makeScale(0.13, 1.59, 1.38).setPosition(10, 4, 3))
  scene.add(panes)
  const release = joinery(scene, 133)
  const trim = scene.getObjectByName('street-joinery') as InstancedMesh
  expect(trim.count).toBeGreaterThan(6)
  trim.computeBoundingBox()
  expect(trim.boundingBox!.min.y).toBeGreaterThan(2.9)
  expect(trim.boundingBox!.min.x).toBeGreaterThan(9)
  release?.()
  expect(scene.children).toEqual([panes])
  panes.dispose()
  panes.material.dispose()
  panes.geometry.dispose()
})
it('builds a complete human silhouette with grounded soles and finite normals', () => {
  const body = silhouette()
  body.computeBoundingBox()
  expect(body.boundingBox!.min.y).toBeCloseTo(0, 2)
  expect(body.boundingBox!.max.y).toBeCloseTo(1.76, 2)
  expect(body.getAttribute('normal').array.every(Number.isFinite)).toBe(true)
  expect(body.getAttribute('region').count).toEqual(body.getAttribute('position').count)
  body.dispose()
})
