import * as THREE from 'three'
import { aspect } from '@black-whale/island-kit/geography'
import { outerCities, type OuterCityPlan } from '../outerCities'
import { outerCityLevel, outerDeckHeight, outerStreets, outerWorldPoint } from '../outerCityWorld'
import {
  crossStreetPosition,
  mainStreetWidth,
  outerSideStreets,
  outerStreetLegs,
  sideStreetWidth,
  sidewalkWidth,
  streetHalfSpan,
  streetPosition,
  type StreetLeg,
} from '../outerStreetPlan'
import { outerCityScene } from './sectors/outerCityScene'
import { box, guideSign } from '@black-whale/island-kit/three/props'
import { batchOuterCity } from './outerCityBatches'
import { groundHeight, worldPoint } from './terrainSurface'

type Ground = { city: OuterCityPlan; base: number }
type Band = { positions: number[]; level: number; height?: number; width?: number }
const sidewalkSpan = mainStreetWidth / 2 + sidewalkWidth

function quad(positions: number[], [a, b, c, d]: THREE.Vector3[]) {
  for (const vertex of [a, b, d, a, d, c]) positions.push(vertex.x, vertex.y, vertex.z)
}

function paveLeg(ground: Ground, leg: StreetLeg, band: Band) {
  const steps = Math.ceil(leg.length / 2)
  function edge(index: number, side: number) {
    const along = (index * leg.length) / steps
    const across = band.width ?? streetHalfSpan(leg, along)
    const point = streetPosition(leg, along, side * across)
    return worldPoint(point, outerDeckHeight(ground, point, ground.base) + band.level)
  }
  for (let i = 0; i < steps; i++) {
    const a = edge(i, -1),
      b = edge(i, 1),
      c = edge(i + 1, -1),
      d = edge(i + 1, 1)
    quad(band.positions, [a, b, c, d])
    if (!band.height) continue
    const down = (vertex: THREE.Vector3) => vertex.clone().setY(vertex.y - band.height!)
    quad(band.positions, [a, c, down(a), down(c)])
    quad(band.positions, [d, b, down(d), down(b)])
  }
}

function streetMesh(positions: number[], material: THREE.MeshStandardMaterial) {
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.computeVertexNormals()
  const mesh = new THREE.Mesh(geometry, material)
  mesh.receiveShadow = true
  return mesh
}

function paveCorner(
  ground: Ground,
  leg: StreetLeg,
  { material, band }: { material: THREE.Material; band: Band },
) {
  const radius = band.width ?? leg.widths[1]
  const height = band.height ?? 0.06
  const join = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, 28), material)
  const y = outerDeckHeight(ground, leg.to, ground.base) + band.level - height / 2 - 0.007
  join.receiveShadow = true
  join.position.copy(worldPoint(leg.to, y))
  return join
}

function streetFurniture(ground: Ground, leg: StreetLeg, root: THREE.Group) {
  const cross = crossStreetPosition(leg)
  for (let along = 8; along < leg.length - 4; along += 14) {
    if (cross !== undefined && Math.abs(along - cross) < 3) continue
    for (const side of [-1, 1]) {
      const location = streetPosition(leg, along, side * (sidewalkSpan - 0.55))
      const lantern = new THREE.Group()
      lantern.position.copy(worldPoint(location, outerDeckHeight(ground, location, ground.base)))
      lantern.add(
        box([0.13, 2.7, 0.13], lampMetal, [0, 1.35, 0]),
        box([0.4, 0.44, 0.4], lampGlass, [0, 2.84, 0]),
        box([0.5, 0.12, 0.5], lampMetal, [0, 3.1, 0]),
      )
      root.add(lantern)
    }
  }
}

const lampMetal = new THREE.MeshStandardMaterial({ color: '#4c4e46' })
const lampGlass = new THREE.MeshStandardMaterial({
  color: '#f5da99',
  emissive: '#ad733a',
  emissiveIntensity: 0.55,
})

function streetQuarter(city: OuterCityPlan) {
  const ground: Ground = { city, base: groundHeight(city.gate) }
  const root = new THREE.Group()
  root.name = city.name + ' · Rues et quais'
  const legs = outerStreets(city)
  const streetColors =
    city.town === '12' ? ['#a69b83', '#d2bc9e', '#a99076'] : ['#a1a48e', '#cec1b6', '#aa9e9c']
  const bands: Band[] = [
    { positions: [], level: 0.012, height: 2.7 },
    { positions: [], level: 0.041, width: sidewalkSpan },
    { positions: [], level: 0.049, width: mainStreetWidth / 2 },
  ]
  for (const [index, band] of bands.entries()) {
    const material = new THREE.MeshStandardMaterial({
      color: streetColors[index],
      side: THREE.DoubleSide,
    })
    for (const leg of legs) paveLeg(ground, leg, band)
    for (const leg of legs.slice(0, -1)) root.add(paveCorner(ground, leg, { material, band }))
    root.add(streetMesh(band.positions, material))
  }
  const alleys = { positions: [], level: 0.033, width: sideStreetWidth / 2 }
  for (const points of outerSideStreets(legs)) {
    for (const leg of outerStreetLegs(
      points,
      points.map(() => sideStreetWidth / 2),
    ))
      paveLeg(ground, leg, alleys)
  }
  root.add(
    streetMesh(
      alleys.positions,
      new THREE.MeshStandardMaterial({ color: streetColors[1], side: THREE.DoubleSide }),
    ),
  )
  for (const leg of legs) streetFurniture(ground, leg, root)
  const sign = guideSign({ label: city.name, arrow: '↑', width: 4.5, color: '#574b3f' })
  sign.position.copy(worldPoint({ x: city.gate.x - 0.4, y: city.gate.y - 4.8 * aspect }))
  sign.rotation.y = -Math.PI / 2
  root.add(sign)
  return root
}

export function addOuterCityLinks(scene: THREE.Scene) {
  for (const city of outerCities) {
    const root = outerCityScene(city)
    batchOuterCity(root)
    root.name = city.name
    root.position.copy(worldPoint(outerWorldPoint(city, { x: 0, z: 0 }), outerCityLevel))
    root.rotation.y = Math.PI / 2
    scene.add(root, streetQuarter(city))
  }
}
