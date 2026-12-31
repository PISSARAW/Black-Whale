import * as THREE from 'three'
import { avenuePoint, cityAvenues, type CityAvenue } from '../cityAvenues'
import { coastDistance, lakeDistance } from '../terrainField'
import { box, guideSign } from '@black-whale/island-kit/three/props'
import { groundHeight, worldPoint } from './terrainSurface'

const paving = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.94 })
const iron = new THREE.MeshStandardMaterial({ color: '#474643', roughness: 0.82 })
const glass = new THREE.MeshStandardMaterial({
  color: '#ffdfa2',
  emissive: '#bd803e',
  emissiveIntensity: 0.45,
  roughness: 0.58,
})

function pavedGround(avenue: CityAvenue) {
  const vertices: number[] = []
  const colors: number[] = []
  const base = new THREE.Color(avenue.ward.plan.paving)
  const tile = 0.55
  for (let row = 0; row * tile < avenue.span + 2.2; row++) {
    const along = row * tile
    const square = along > avenue.span - 2
    for (let column = -6; column <= 6; column++) {
      const across = (column + (row % 2) * 0.5) * tile
      const halfWidth = square ? 3.25 : Math.min(1.95, 0.95 + along * 0.65)
      if (Math.abs(across) > halfWidth) continue
      const points = [
        avenuePoint(avenue, along, across - tile / 2),
        avenuePoint(avenue, along, across + tile / 2 - 0.018),
        avenuePoint(avenue, along + tile - 0.018, across - tile / 2),
        avenuePoint(avenue, along + tile - 0.018, across + tile / 2 - 0.018),
      ]
      if (points.some((point) => coastDistance(point) < 0.58 || lakeDistance(point) > -0.5))
        continue
      const shade = 0.89 + 0.13 * Math.cos(row * 2.36 + column * 4.1)
      const tint = base.clone().multiplyScalar(shade * (Math.abs(across) > 1.25 ? 1.19 : 1))
      for (const index of [0, 1, 2, 1, 3, 2]) {
        const point = points[index]
        vertices.push(...worldPoint(point, groundHeight(point) + 0.055).toArray())
        colors.push(tint.r, tint.g, tint.b)
      }
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  const mesh = new THREE.Mesh(geometry, paving)
  mesh.receiveShadow = true
  return mesh
}

function lamp() {
  const root = new THREE.Group()
  root.add(
    box([0.25, 0.17, 0.25], iron, [0, 0.09, 0]),
    box([0.07, 2.46, 0.07], iron, [0, 1.23, 0]),
    box([0.27, 0.28, 0.27], glass, [0, 2.48, 0]),
    box([0.34, 0.08, 0.34], iron, [0, 2.65, 0]),
  )
  return root
}

function streetGate(avenue: CityAvenue) {
  const facade = new THREE.MeshStandardMaterial({
    color: avenue.ward.plan.walls[0],
    roughness: 0.9,
  })
  const roof = new THREE.MeshStandardMaterial({ color: avenue.ward.plan.roofs[0], roughness: 0.88 })
  const group = new THREE.Group()
  const [dx, dz] = avenue.direction
  group.position.copy(worldPoint(avenuePoint(avenue, 1.1)))
  group.rotation.y = Math.atan2(dx, dz)
  for (const side of [-1, 1]) {
    const x = side * 2.33
    group.add(
      box([0.6, 3.22, 0.64], facade, [x, 1.61, 0]),
      box([0.81, 0.21, 0.83], roof, [x, 3.18, 0]),
      box([0.78, 0.17, 0.79], facade, [x, 0.15, 0]),
    )
    const glow = lamp()
    glow.position.set(x, 0, -0.88)
    group.add(glow)
  }
  group.add(box([5.0, 0.21, 0.51], roof, [0, 3.04, 0]))
  const sign = guideSign({
    label: avenue.ward.plan.name,
    width: 3.4,
    arrow: '↑',
    color: avenue.ward.plan.roofs[0],
  })
  sign.children[0].visible = false
  sign.position.set(0, 1.65, -0.33)
  sign.rotation.y = Math.PI
  group.add(sign)
  return group
}

function squareFurniture(avenue: CityAvenue) {
  const group = new THREE.Group()
  const stallStone = new THREE.MeshStandardMaterial({
    color: avenue.ward.plan.walls[1],
    roughness: 0.9,
  })
  const wood = new THREE.MeshStandardMaterial({ color: '#695142', roughness: 0.92 })
  const canopy = new THREE.MeshStandardMaterial({
    color: avenue.ward.plan.roofs[1],
    roughness: 0.94,
  })
  const sign = guideSign({
    label: avenue.square,
    width: 2.38,
    arrow: '→',
    color: avenue.ward.plan.roofs[0],
  })
  sign.position.copy(worldPoint(avenuePoint(avenue, avenue.span - 0.65, -2.45)))
  group.add(sign)
  for (const side of [-1, 1]) {
    const light = lamp()
    light.position.copy(worldPoint(avenuePoint(avenue, avenue.span + 0.4, side * 2.8)))
    group.add(light)
  }
  const [dx, dz] = avenue.direction
  for (const side of [-1, 1]) {
    const point = avenuePoint(avenue, avenue.span - 0.8, side * 2.4)
    if (coastDistance(point) < 0.9 || lakeDistance(point) > -0.5) continue
    const stall = new THREE.Group()
    stall.position.copy(worldPoint(point))
    stall.rotation.y = Math.atan2(dx, dz)
    stall.add(
      box([0.55, 0.64, 1.28], stallStone, [0, 0.32, 0]),
      box([0.64, 0.07, 1.38], wood, [0, 0.67, 0]),
      box([0.86, 0.09, 1.56], canopy, [0.02, 1.72, 0]),
    )
    for (const end of [-1, 1])
      stall.add(box([0.07, 1.17, 0.076], wood, [side * 0.24, 1.16, end * 0.59]))
    group.add(stall)
  }
  return group
}

export function addArrivalStreets(scene: THREE.Scene) {
  for (const avenue of cityAvenues()) {
    const group = new THREE.Group()
    group.name = avenue.ward.plan.name + ' · ' + avenue.name
    group.userData.cityArrival = avenue.town
    group.add(pavedGround(avenue), squareFurniture(avenue))
    if (avenue.town !== '20') group.add(streetGate(avenue))
    scene.add(group)
  }
}
