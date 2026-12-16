import { expect, it, vi } from 'vitest'
import * as THREE from 'three'
import { batchSeatedCrowd } from './staticCrowd'

it('batches seated meshes in crowd space, retaining transforms, colours and shared resources', () => {
  const geometry = new THREE.BoxGeometry()
  const root = new THREE.Group()
  root.position.set(1, 2, 3)
  const people = [0xff0000, 0x0000ff].map((color, index) => {
    const group = new THREE.Group()
    group.position.x = index
    group.add(new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color })))
    root.add(group)
    return group
  })
  const shared = vi.spyOn(geometry, 'dispose')
  const dispose = batchSeatedCrowd(
    { THREE, geometry: (g) => g, glow: (color) => new THREE.MeshBasicMaterial({ color }) },
    root,
    people,
  )
  const batch = root.getObjectByName('clash-seated-crowd') as THREE.InstancedMesh
  expect(batch.count).toBe(2)
  const released = vi.spyOn(batch, 'dispose')
  const matrix = new THREE.Matrix4()
  batch.getMatrixAt(1, matrix)
  expect(matrix.elements).toEqual(new THREE.Matrix4().makeTranslation(1, 0, 0).elements)
  const color = new THREE.Color()
  batch.getColorAt(1, color)
  expect(color.getHex()).toBe(0x0000ff)
  expect(people[0].children[0].visible).toBe(false)
  dispose()
  dispose()
  expect(people[0].children[0].visible).toBe(true)
  expect(released).toHaveBeenCalledTimes(1)
  expect(shared).not.toHaveBeenCalled()
})
