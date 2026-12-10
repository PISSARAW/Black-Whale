import {
  BoxGeometry,
  CylinderGeometry,
  Group,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  OctahedronGeometry,
} from 'three'
import { waypoints } from './course'
import { populateMasadora } from './masadoraScenery'
import type { Scene } from 'three'

type Point = [number, number, number]

export function populateIsland(scene: Scene) {
  const materials = new Map<number, MeshStandardMaterial>()
  const geometries = new Map<string, BoxGeometry>()

  function material(color: number) {
    const existing = materials.get(color)
    if (existing) return existing
    const created = new MeshStandardMaterial({ color, roughness: 0.9 })
    materials.set(color, created)
    return created
  }

  function box(size: Point, at: Point, color: number) {
    const key = size.join('/')
    let geometry = geometries.get(key)
    if (!geometry) {
      geometry = new BoxGeometry(...size)
      geometries.set(key, geometry)
    }
    const mesh = new Mesh(geometry, material(color))
    mesh.position.set(...at)
    scene.add(mesh)
    return mesh
  }

  scene.add(new HemisphereLight(0xffedcc, 0x433e68, 2.4))
  box([120, 1, 230], [0, -0.5, -78], 0x749163)
  box([6, 0.06, 79], [0, 0, -45], 0xbba178)
  box([11, 0.12, 16], [0, 0, 0], 0x4b5065)
  for (const x of [-5, 5]) {
    box([1, 5, 16], [x, 2.5, 0], 0x303445)
    for (const z of [-6, -2, 2, 6]) {
      box([0.24, 0.16, 2], [x * 0.89, 2.4, z], 0x96ccd9)
    }
  }
  box([11, 0.6, 16], [0, 5, 0], 0x35384b)
  box([11, 5, 0.5], [0, 2.5, 6], 0x303445)
  const platformGeometry = new CylinderGeometry(0.9, 1.15, 0.27, 8)
  const platform = new Mesh(platformGeometry, material(0x75688a))
  platform.position.set(1.7, 0.5, -2.9)
  scene.add(platform)
  box([0.62, 1, 0.5], [1.7, 1.18, -2.9], 0x997bb2)
  box([0.51, 0.47, 0.49], [1.7, 1.91, -2.9], 0xcaa7d9)

  const hillGeometry = new OctahedronGeometry(1, 0)
  for (let index = 0; index < 12; index += 1) {
    const hill = new Mesh(hillGeometry, material(index % 2 ? 0x6a885d : 0x849a65))
    const side = index % 2 ? -1 : 1
    hill.position.set(side * (13 + (index % 3) * 5), -0.6, -10 - index * 6)
    hill.scale.set(10, 4 + (index % 3) * 1.8, 9)
    scene.add(hill)
  }

  const town = -waypoints.town
  box([14, 0.12, 25], [0, 0, town - 6], 0xc9a982)
  box([0.65, 5, 0.65], [-4.3, 2.5, town + 8], 0x8c644d)
  box([0.65, 5, 0.65], [4.3, 2.5, town + 8], 0x8c644d)
  box([9.2, 0.7, 0.8], [0, 4.65, town + 8], 0x975947)
  for (const x of [-7.1, 7.1]) {
    for (const z of [town + 3, town - 4, town - 11]) {
      box([4.3, 3.2, 4.5], [x, 1.6, z], 0xdfbb8e)
      box([4.9, 0.65, 5.1], [x, 3.4, z], 0x995948)
      box([1, 1.7, 0.1], [x, 0.88, z + 2.27], 0x68504a)
    }
  }
  box([1.5, 1.1, 0.22], [-2.4, 1.55, town], 0x916349)
  box([1.2, 0.81, 0.025], [-2.4, 1.55, town + 0.12], 0xe9d2a4)

  const square = -waypoints.square
  for (const x of [-2.8, 2.8]) {
    box([0.13, 3.7, 0.13], [x, 1.85, square], 0x634737)
  }
  box([5.7, 0.75, 0.15], [0, 3.33, square], 0xb3543c)
  box([2.6, 0.78, 0.81], [2.7, 0.39, square - 2], 0x7d5743)
  const blade = box([1.15, 0.13, 0.14], [2.7, 0.87, square - 1.95], 0xead8a8)
  const guard = box([0.16, 0.13, 0.33], [2.32, 0.87, square - 1.95], 0xc0984c)

  populateMasadora(box)
  const companion = buildCompanion(box)
  scene.add(companion)

  return {
    placeCompanion(distance: number | null) {
      companion.visible = distance !== null
      if (distance !== null) companion.position.set(1.7, 0, -distance - 0.9)
    },
    setSwordVisible(visible: boolean) {
      blade.visible = visible
      guard.visible = visible
    },
    dispose() {
      for (const geometry of geometries.values()) geometry.dispose()
      for (const surface of materials.values()) surface.dispose()
      platformGeometry.dispose()
      hillGeometry.dispose()
    },
  }
}

function buildCompanion(box: (size: Point, at: Point, color: number) => Mesh) {
  const figure = new Group()
  figure.add(
    box([0.38, 0.38, 0.36], [0, 1.38, 0], 0xd7a781),
    box([0.4, 0.14, 0.39], [0, 1.59, 0], 0x403633),
    box([0.54, 0.58, 0.36], [0, 0.91, 0], 0x52785e),
    box([0.32, 0.39, 0.16], [0, 0.96, 0.24], 0xc39560),
    box([0.19, 0.62, 0.26], [-0.13, 0.31, 0], 0x484b58),
    box([0.19, 0.62, 0.26], [0.13, 0.31, 0], 0x484b58),
  )
  figure.visible = false
  return figure
}
