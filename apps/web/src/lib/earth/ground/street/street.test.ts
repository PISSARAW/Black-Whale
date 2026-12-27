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
  const row = 256 * 512 + 256
  expect(map.image.data[row + 20]).toBe(48)
  expect(map.image.data[row + 36]).toBe(0)
  expect(map.image.data[row]).toBe(0)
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
