import * as THREE from 'three'
import { islandDepth, islandWidth, rockyArea, type Point } from '@black-whale/island-kit/geography'
import { atlasDistricts, districtGap } from '@black-whale/island-kit/atlasDistricts'
import { cityAvenueAt } from '../cityAvenues'
import { cityNetwork, cityOnRoad } from '../cityNetwork'
import { distance } from '../terrain'
import { coastDistance, lakeDistance } from '../terrainField'
import { belongsTo, inhabitedBuildings } from '../worldBuildings'
import { urbanPavingAt, urbanPlotAt } from '../urbanLayout'
import { nickesSection } from '@black-whale/island-kit/narrativeInteriors'
import { townPlans } from '../urbanPlans'
import { seededRandom, settlementDistance, travelDistance, worldPoint } from './terrainSurface'

function urbanGround(point: Point) {
  return urbanPavingAt(point) || urbanPlotAt(point, 1.1) || cityAvenueAt(point) || cityOnRoad(point)
}

function plantable(point: Point) {
  const cave = nickesSection(point, 1.4)
  return (
    (!cave || cave.gap > 1.1) &&
    coastDistance(point) > 2.8 &&
    lakeDistance(point) < -2.6 &&
    settlementDistance(point) > 9 &&
    !urbanGround(point) &&
    !atlasDistricts.some((district) => districtGap(district, point) < 1.4) &&
    travelDistance(point) > 1.8 &&
    !inhabitedBuildings.some((site) => belongsTo(site, point, 1.6))
  )
}

function forest() {
  const random = seededRandom(381)
  const points: Point[] = []
  for (let index = 0; index < 3900; index++) {
    const point = { x: random() * islandWidth, y: random() * islandDepth }
    if (!plantable(point) || distance(rockyArea, point) < 13) continue
    const canopy = Math.sin(point.x * 0.105) * Math.cos(point.y * 0.073)
    if (random() < 0.19 - canopy * 0.54) continue
    points.push(point)
  }
  const trunks = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.09, 0.15, 1, 5),
    new THREE.MeshStandardMaterial({ color: '#76563a', roughness: 1 }),
    points.length,
  )
  const crowns = new THREE.InstancedMesh(
    new THREE.IcosahedronGeometry(1, 0),
    new THREE.MeshStandardMaterial({ flatShading: true, roughness: 1 }),
    points.length * 2,
  )
  const dark = new THREE.Color('#4a6636')
  const light = new THREE.Color('#93a758')
  const transform = new THREE.Object3D()
  points.forEach((point, index) => {
    const height = 2.6 + random() * 3.1
    const width = 0.78 + random() * 0.7
    transform.position.copy(worldPoint(point))
    transform.rotation.y = random() * 6.28
    transform.position.y += height * 0.28
    transform.scale.set(width, height * 0.56, width)
    transform.updateMatrix()
    trunks.setMatrixAt(index, transform.matrix)
    for (let tier = 0; tier < 2; tier++) {
      transform.position.y += height * (tier ? 0.22 : 0.28)
      transform.scale.set(width * (tier ? 0.68 : 1), height * 0.37, width)
      transform.updateMatrix()
      crowns.setMatrixAt(index * 2 + tier, transform.matrix)
      crowns.setColorAt(index * 2 + tier, dark.clone().lerp(light, 0.12 + random() * 0.8))
    }
  })
  crowns.castShadow = true
  return [trunks, crowns]
}

function rocks() {
  const random = seededRandom(280)
  const points: Point[] = []
  for (let index = 0; index < 480; index++) {
    const point = { x: random() * islandWidth, y: random() * islandDepth }
    if (plantable(point)) points.push(point)
  }
  const mesh = new THREE.InstancedMesh(
    new THREE.DodecahedronGeometry(1, 0),
    new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true }),
    points.length,
  )
  const dummy = new THREE.Object3D()
  const color = new THREE.Color('#a69b85')
  points.forEach((point, index) => {
    const size = 0.24 + random() * 0.75
    dummy.position.copy(worldPoint(point))
    dummy.scale.set(size, size * 0.64, size * 1.15)
    dummy.rotation.set(random(), random() * 6.28, random())
    dummy.updateMatrix()
    mesh.setMatrixAt(index, dummy.matrix)
    mesh.setColorAt(index, color.clone().multiplyScalar(0.64 + random() * 0.48))
  })
  return mesh
}

export function makeWoodland() {
  for (const town of Object.keys(townPlans)) cityNetwork(town)
  return [...forest(), rocks()]
}
