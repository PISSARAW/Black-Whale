import * as THREE from 'three'
import { buildingPassage } from '@black-whale/island-kit/worldPassages'
import {
  buildings,
  parvisPavilionSide,
  razorGymSite,
} from '@black-whale/island-kit/settlementLayout'
import { convertedHouse } from '../urbanLayout'
import { makeLiveBuilding, makeEtaTower } from './liveBuildings'
import { buildParvisPavilion } from './atlasPlaces/parvis-masadora'
import { fitAtlasPiece, markAtlasModel } from './atlasPlacement'
import { box, guideSign } from '@black-whale/island-kit/three/props'
import { makeRazorGym } from './razorGym'
import { worldPoint } from './terrainSurface'

type Building = (typeof buildings)[number]

const palettes = {
  market: ['#dcc5a3', '#723e3a', '#593f37'],
  slate: ['#bcbc9e', '#49596b', '#57473b'],
  sand: ['#decca4', '#40756a', '#a47a57'],
  rose: ['#e9bdad', '#a04357', '#835368'],
  sea: ['#cad4c4', '#4b7082', '#715344'],
}

function material(color: string) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.85, flatShading: true })
}

function roof(width: number, depth: number, rise: number) {
  const shape = new THREE.Shape()
  shape.moveTo(-width / 2, 0)
  shape.lineTo(0, rise)
  shape.lineTo(width / 2, 0)
  shape.closePath()
  const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false })
  geometry.translate(0, 0, -depth / 2)
  return geometry
}

function solid(geometry: THREE.BufferGeometry, mat: THREE.Material, height: number) {
  const mesh = new THREE.Mesh(geometry, mat)
  mesh.position.y = height
  mesh.castShadow = true
  mesh.receiveShadow = true
  return mesh
}

function roundBuilding(group: THREE.Group, site: Building, mats: THREE.Material[]) {
  const [width, height] = site.size
  const [wall, tiles, frame] = mats
  const radius = width / 2
  group.add(solid(new THREE.CylinderGeometry(radius * 0.83, radius, height, 14), wall, height / 2))
  group.add(
    solid(new THREE.CylinderGeometry(radius * 0.94, radius * 0.96, 0.22, 12), frame, height - 0.12),
  )
  if (site.kind === 'turret') {
    group.add(solid(new THREE.ConeGeometry(radius * 1.05, 2.15, 11), tiles, height + 1.07))
  } else {
    group.add(
      solid(new THREE.SphereGeometry(radius, 12, 8, 0, 2 * Math.PI, 0, Math.PI / 2), tiles, height),
    )
  }
}

function lighthouse(group: THREE.Group, site: Building, mats: THREE.Material[]) {
  const [width, height] = site.size
  const [wall, tiles] = mats
  const radius = width / 2
  group.add(solid(new THREE.CylinderGeometry(radius * 0.83, radius, height, 14), wall, height / 2))
  for (const y of [height * 0.44, height * 0.76, height]) {
    const r = radius * (1.05 - (y / height) * 0.39)
    group.add(solid(new THREE.CylinderGeometry(r, r, 0.34, 14), tiles, y))
  }
  const lamp = new THREE.MeshStandardMaterial({
    color: '#ffc85a',
    emissive: '#ffab3d',
    emissiveIntensity: 1.7,
  })
  group.add(
    solid(new THREE.CylinderGeometry(0.66, 0.66, 0.95, 10), lamp, height + 0.45),
    solid(new THREE.ConeGeometry(0.97, 0.85, 10), tiles, height + 1.28),
  )
}

function squareBuilding(group: THREE.Group, site: Building, mats: THREE.Material[]) {
  const [width, height, depth] = site.size
  const [wall, tiles, frame] = mats
  group.add(box([width, height + 0.5, depth], wall, [0, (height - 0.5) / 2, 0]))
  if (site.kind === 'wall') {
    return group.add(box([width + 0.15, 0.18, depth + 0.18], tiles, [0, height, 0]))
  }
  group.add(solid(roof(width + 0.56, depth + 0.54, width * 0.31), tiles, height))
  group.add(box([width * 0.21, 1.37, 0.12], frame, [0, 0.71, depth / 2 + 0.03]))
  for (const x of [-width * 0.28, width * 0.28]) {
    group.add(box([0.5, 0.65, 0.11], frame, [x, height - 0.82, depth / 2 + 0.02]))
  }
}

function model(site: Building, mats: THREE.Material[]) {
  const root = new THREE.Group()
  root.position.copy(worldPoint(site.center))
  if (site.kind === 'dome' || site.kind === 'turret') roundBuilding(root, site, mats)
  else if (site.kind === 'lighthouse') lighthouse(root, site, mats)
  else squareBuilding(root, site, mats)
  if (site.label && site.kind !== 'lighthouse') {
    const sign = guideSign({ label: site.label, arrow: '↑', width: 1.75, color: '#50413e' })
    sign.position.set(0, -0.44, site.size[2] / 2 + 0.4)
    root.add(sign)
  }
  return root
}

export function makeArchitecture(scene: THREE.Scene) {
  const materials = Object.fromEntries(
    Object.entries(palettes).map(([style, colors]) => [style, colors.map(material)]),
  )
  for (const site of buildings) {
    if (convertedHouse(site)) continue
    const side = parvisPavilionSide(site)
    if (side !== undefined) {
      const pavilion = fitAtlasPiece(buildParvisPavilion(side), site.size)
      pavilion.position.copy(worldPoint(site.center))
      scene.add(markAtlasModel(pavilion, '51', '18'))
      continue
    }
    if (site === razorGymSite) {
      scene.add(makeRazorGym(site).root)
      continue
    }
    if (site.kind === 'eta') {
      scene.add(makeEtaTower(site).root)
      continue
    }
    const entrance = buildingPassage(site)
    if (!entrance) {
      scene.add(model(site, materials[site.style]))
      continue
    }
    scene.add(makeLiveBuilding(site, entrance, materials[site.style]))
  }
}
