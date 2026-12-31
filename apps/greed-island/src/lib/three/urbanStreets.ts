import * as THREE from 'three'
import { onAiaiApproach } from '../aiaiPromenade'
import { atlasDistricts, districtGap } from '@black-whale/island-kit/atlasDistricts'
import { aspect, type Point } from '@black-whale/island-kit/geography'
import { offset } from '@black-whale/island-kit/placeLayout'
import { distance, walkable } from '../terrain'
import { cityNetwork } from '../cityNetwork'
import { addArrivalStreets } from './arrivalStreets'
import { coastDistance, lakeDistance } from '../terrainField'
import { urbanLots, urbanPoint, type UrbanLot } from '../urbanLayout'
import { townPlans, urbanWards, type UrbanWard } from '../urbanPlans'
import { inUrbanStreet, urbanLocal } from '../urbanStreetGeometry'
import { belongsTo, inhabitedBuildings } from '../worldBuildings'
import { civicInterior } from '@black-whale/island-kit/civicInteriors'
import { nickesSection } from '@black-whale/island-kit/narrativeInteriors'
import { isExchangeBuilding } from '@black-whale/island-kit/exchangeInteriors'
import { isAntokibaShop } from '@black-whale/island-kit/antokibaInteriors'
import { fishShop, princessHall } from '@black-whale/island-kit/streetInteriors'
import { addUrbanBuildings } from './urbanBuildings'
import { box, guideSign } from '@black-whale/island-kit/three/props'
import { foundationHeight, groundHeight, worldPoint } from './terrainSurface'

type Paving = { positions: number[]; colors: number[] }

const paving = new THREE.MeshStandardMaterial({
  roughness: 0.96,
  side: THREE.DoubleSide,
  vertexColors: true,
})
const metal = new THREE.MeshStandardMaterial({ color: '#475351', roughness: 0.68 })
const lamp = new THREE.MeshStandardMaterial({
  color: '#f5da99',
  emissive: '#dca459',
  emissiveIntensity: 0.55,
})

const streetBuildings = inhabitedBuildings.filter(
  ({ label }) =>
    isAntokibaShop(label) ||
    isExchangeBuilding(label) ||
    civicInterior(label) !== undefined ||
    label === 'Marché aux poissons' ||
    label === 'Édifice de la princesse',
)
const stairDepth = princessHall.stairs.tread * princessHall.stairs.count

function reservedThreshold(point: Point) {
  if (onAiaiApproach(point)) return true
  const cave = nickesSection(point, 1.4)
  if (cave && cave.gap < 1.6) return true
  return streetBuildings.some((site) => belongsTo(site, point) || streetEntrance(site, point))
}

function streetEntrance(site: (typeof streetBuildings)[number], point: Point) {
  const { label, size } = site
  if (isExchangeBuilding(label))
    return withinEntrance(site, point, { depth: size[2], reach: 1.02, halfWidth: 2.28 })
  if (isAntokibaShop(label) || civicInterior(label))
    return withinEntrance(site, point, { depth: size[2], reach: 0.6, halfWidth: 1.56 })
  if (label === 'Marché aux poissons')
    return withinEntrance(site, point, { depth: fishShop.depth, reach: 0.89, halfWidth: 2.64 })
  return withinEntrance(site, point, {
    depth: princessHall.depth,
    reach: stairDepth + 1.4,
    halfWidth: princessHall.stairs.width / 2 + 0.8,
  })
}

function withinEntrance(
  site: (typeof streetBuildings)[number],
  point: Point,
  { depth, reach, halfWidth }: { depth: number; reach: number; halfWidth: number },
) {
  const z = (point.y - site.center.y) / aspect - depth / 2
  return z > 0 && z < reach && Math.abs(point.x - site.center.x) < halfWidth
}

type TileMaterial = { color: THREE.Color; street?: true }

function addTile(target: Paving, corners: Point[], { color, street }: TileMaterial) {
  if (corners.some(reservedThreshold)) return
  for (const index of [0, 3, 1, 0, 2, 3]) {
    const point = corners[index]
    const height = street ? groundHeight(point) + 0.083 : foundationHeight(point) + 0.065
    const vertex = worldPoint(point, height)
    target.positions.push(vertex.x, vertex.y, vertex.z)
    target.colors.push(color.r, color.g, color.b)
  }
}

function pavingMesh({ positions, colors }: Paving) {
  const shape = new THREE.BufferGeometry()
  shape.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  shape.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  shape.computeVertexNormals()
  const mesh = new THREE.Mesh(shape, paving.clone())
  mesh.receiveShadow = true
  return mesh
}

function dryGround(point: Point) {
  return coastDistance(point) > 0.49 && lakeDistance(point) < -0.5
}

function wardTiles(ward: UrbanWard, result: Paving) {
  const step = 0.55
  const { streetHalfWidth } = ward
  const overlappingWards = () => {
    const earlierWards = ward.expansion ? urbanWards.slice(0, urbanWards.indexOf(ward)) : []
    return earlierWards
  }
  const earlierWards = overlappingWards()
  const baseColor = new THREE.Color(ward.plan.paving)
  for (let x = -ward.width - streetHalfWidth; x < ward.width + streetHalfWidth; x += step) {
    for (let z = -ward.depth - streetHalfWidth; z < ward.depth + streetHalfWidth; z += step) {
      const t = ((Math.round((z + 30) / step) % 2) * step) / 2
      const center = offset(ward.point, x + step / 2 + t, z + step / 2)
      if (
        !inUrbanStreet(ward, center) ||
        earlierWards.some((neighbor) => inUrbanStreet(neighbor, center)) ||
        !dryGround(center) ||
        atlasDistricts.some((district) => districtGap(district, center) < 0.05)
      )
        continue
      const corners = [
        offset(center, -step * 0.49, -step * 0.49),
        offset(center, step * 0.49, -step * 0.49),
        offset(center, -step * 0.49, step * 0.49),
        offset(center, step * 0.49, step * 0.49),
      ]
      const [u, v] = urbanLocal(ward, center)
      const edgeX = Math.min(Math.abs(u), Math.abs(Math.abs(u) - ward.width))
      const edgeZ = Math.min(Math.abs(v), Math.abs(Math.abs(v) - ward.depth))
      const curb = ward.expansion?.boulevard ? streetHalfWidth - 0.62 : 1.13
      const sidewalk = Math.min(edgeX, edgeZ) > curb
      const variation = 0.96 + 0.08 * Math.sin(x * 13 + z * 17)
      const color = baseColor.clone().multiplyScalar(variation * (sidewalk ? 1.15 : 0.98))
      addTile(result, corners, { color })
    }
  }
}

function layConnector({
  from,
  to,
  result,
  color,
  width,
}: {
  from: Point
  to: Point
  result: Paving
  color: THREE.Color
  width: number
}) {
  const dx = to.x - from.x
  const dz = (to.y - from.y) / aspect
  const length = Math.hypot(dx, dz)
  const steps = Math.ceil(length / 0.45)
  if (!steps) return
  const at = (fraction: number, side = 0) =>
    offset(from, fraction * dx - (side * dz) / length, fraction * dz + (side * dx) / length)
  for (let index = 0; index < steps; index++) {
    const middle = (index + 0.5) / steps
    const center = at(middle)
    if (!dryGround(center) || urbanWards.some((ward) => inUrbanStreet(ward, center))) continue
    const left = curbWidth(at, middle, width / 2)
    const right = curbWidth(at, middle, -width / 2)
    const a = index / steps
    const b = (index + 1) / steps
    const coreLeft = left * 0.66
    const coreRight = right * 0.66
    const shade = {
      color: color.clone().multiplyScalar(0.94 + 0.055 * Math.cos(index * 2.67)),
      street: true,
    } as const
    const kerb = { color: color.clone().multiplyScalar(1.28), street: true } as const
    addTile(result, [at(a, coreLeft), at(a, coreRight), at(b, coreLeft), at(b, coreRight)], shade)
    addTile(result, [at(a, left), at(a, coreLeft), at(b, left), at(b, coreLeft)], kerb)
    addTile(result, [at(a, coreRight), at(a, right), at(b, coreRight), at(b, right)], kerb)
  }
}

function curbWidth(at: (fraction: number, side: number) => Point, middle: number, side: number) {
  for (const fraction of [1, 0.72, 0.46, 0.25]) {
    const edge = at(middle, side * fraction)
    if (dryGround(edge) && walkable(edge, false)) return side * fraction
  }
  return 0
}

function addCityRoads(scene: THREE.Scene) {
  for (const [town, plan] of Object.entries(townPlans)) {
    const result: Paving = { positions: [], colors: [] }
    const color = new THREE.Color(plan.paving).multiplyScalar(0.91)
    for (const { points, width, paved, boulevard } of cityNetwork(town).roads) {
      if (paved) continue
      for (const [index, to] of points.entries()) {
        const from = points[index - 1]
        if (!from) continue
        layConnector({ from, to, result, color, width })
        if (boulevard) lineBoulevard(scene, { from, to, width })
      }
    }
    const mesh = pavingMesh(result)
    mesh.name = plan.name + ' · Réseau de rues'
    mesh.userData.cityRoads = town
    scene.add(mesh)
  }
}

function doorstepPaving(lot: UrbanLot, result: Paving) {
  if (lot.entryRise) return
  const side = lot.width / 2
  const front = lot.depth / 2
  const color = new THREE.Color(lot.ward.plan.paving).multiplyScalar(1.13)
  addTile(
    result,
    [
      urbanPoint(lot, -side, front),
      urbanPoint(lot, side, front),
      urbanPoint(lot, -side, front + 0.62),
      urbanPoint(lot, side, front + 0.62),
    ],
    { color },
  )
}

function streetLamp(point: Point) {
  const root = new THREE.Group()
  root.position.copy(worldPoint(point, groundHeight(point)))
  root.add(
    box([0.29, 0.19, 0.29], metal, [0, 0.08, 0]),
    box([0.08, 2.24, 0.08], metal, [0, 1.18, 0]),
    box([0.31, 0.29, 0.31], lamp, [0, 2.28, 0]),
    box([0.39, 0.095, 0.39], metal, [0, 2.47, 0]),
  )
  return root
}

function lineBoulevard(
  scene: THREE.Scene,
  {
    from,
    to,
    width,
  }: {
    from: Point
    to: Point
    width: number
  },
) {
  const length = distance(from, to)
  const dx = (to.x - from.x) / length
  const dz = (to.y - from.y) / (length * aspect)
  for (let along = 8; along < length - 4; along += 12) {
    for (const side of [-1, 1]) {
      const edge = (width / 2 - 0.35) * side
      const point = offset(from, dx * along - dz * edge, dz * along + dx * edge)
      if (walkable(point, false) && !reservedThreshold(point)) scene.add(streetLamp(point))
    }
  }
}

const parkWood = new THREE.MeshStandardMaterial({ color: '#76533a' })
const parkLeaves = new THREE.MeshStandardMaterial({ color: '#6f8e49', flatShading: true })
const parkCrown = new THREE.IcosahedronGeometry(1.15, 1)

function plantPromenade(root: THREE.Group, ward: UrbanWard) {
  for (const side of [-1, 1]) {
    for (const x of [-ward.width + 2.4, -5, 5, ward.width - 2.4]) {
      const point = offset(ward.point, x, side * (ward.streetHalfWidth + 1.1))
      if (!walkable(point, false) || reservedThreshold(point)) continue
      const tree = new THREE.Group()
      tree.position.copy(worldPoint(point, groundHeight(point)))
      const crown = new THREE.Mesh(parkCrown, parkLeaves)
      crown.position.y = 2.5
      crown.scale.y = 1.15
      crown.castShadow = true
      tree.add(box([0.22, 2.45, 0.22], parkWood, [0, 1.22, 0]), crown)
      root.add(tree)
    }
  }
}

function squareFurniture(root: THREE.Group, ward: UrbanWard) {
  for (const side of [-1, 1]) {
    const position = offset(ward.point, side * 2.2, -2.02)
    if (!reservedThreshold(position) && walkable(position, true)) root.add(streetLamp(position))
  }
  const position = offset(ward.point, -2.05, 2.23)
  if (reservedThreshold(position) || !walkable(position, true)) return
  const sign = guideSign({ label: ward.name, arrow: '↑', width: 2.45, color: '#514d42' })
  const reverse = sign.children.at(-1)!.clone()
  reverse.position.z *= -1
  reverse.rotation.y = Math.PI
  sign.add(reverse)
  sign.position.copy(worldPoint(position))
  root.add(sign)
}

export function addUrbanStreets(scene: THREE.Scene) {
  const lots = urbanLots()
  addArrivalStreets(scene)
  addCityRoads(scene)
  for (const ward of urbanWards) {
    const blocks = lots.filter((lot) => lot.ward === ward)
    const root = new THREE.Group()
    root.name = ward.plan.name + ' · ' + ward.name
    root.userData.urbanWard = ward.id
    const result: Paving = { positions: [], colors: [] }
    wardTiles(ward, result)
    for (const lot of blocks) doorstepPaving(lot, result)
    root.add(pavingMesh(result))
    addUrbanBuildings(root, blocks)
    if (ward.expansion?.boulevard?.park) plantPromenade(root, ward)
    squareFurniture(root, ward)
    scene.add(root)
  }
}
