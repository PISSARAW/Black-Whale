import * as THREE from 'three'
import { isAntokibaShop } from '@black-whale/island-kit/antokibaInteriors'
import { buildings } from '@black-whale/island-kit/settlementLayout'
import { goreinuRestaurant } from '@black-whale/island-kit/narrativeInteriors'
import { worldPoint } from './terrainSurface'

const affectedScenery: Partial<Record<string, string>> = {
  '21': 'Casino',
  '24': 'Château de Limeiro',
  '13': 'Casino',
  '33': 'Caveau de Riquewihr',
  '47': 'Cartes de sort',
  '49': goreinuRestaurant.label,
  '53': 'Tour d’Elena',
  '58': 'Casino',
  '63': 'Cartes de sort',
  '77': 'Comptoir d’échange',
  '78': 'Bar de Bopobo',
  '79': 'Comptoir de Masadora',
  '81': 'Édifice de la princesse',
}

const approachClearance: Partial<Record<string, number>> = { '78': 8, '81': 4.5 }

function streetBounds(sites: typeof buildings, padding = 0) {
  const bounds = new THREE.Box3()
  for (const site of sites) {
    const { x, z } = worldPoint(site.center, 0)
    const [width, , depth] = site.size
    bounds.expandByPoint(new THREE.Vector3(x - width / 2 - padding, 0, z - depth / 2 - padding))
    bounds.expandByPoint(new THREE.Vector3(x + width / 2 + padding, 0, z + depth / 2 + padding))
  }
  return bounds
}

function sceneryBounds(entry: string) {
  if (entry === '14')
    return streetBounds(
      buildings.filter(({ label }) => isAntokibaShop(label)),
      0.8,
    )
  if (entry === '17') {
    const shops = buildings.filter(
      ({ label }) => label === 'Cartes de sort' || label === 'Comptoir de Masadora',
    )
    return streetBounds(shops)
  }
  const label = affectedScenery[entry]
  if (!label) return
  const site = buildings.find((building) => building.label === label)
  if (!site) return
  const { x, z } = worldPoint(site.center, 0)
  const [width, , depth] = site.size
  const approach = approachClearance[entry] ?? 0
  const halfWidth = width / 2 + (approach ? 2 : 0)
  return new THREE.Box3(
    new THREE.Vector3(x - halfWidth, 0, z - depth / 2),
    new THREE.Vector3(x + halfWidth, 0, z + depth / 2 + approach),
  )
}

export function clearInteriorSpace(model: THREE.Object3D, entry: string) {
  const bounds = sceneryBounds(entry)
  if (!bounds) return
  const { min, max } = bounds
  // Four inward-facing half-spaces mark the part of the scenery to remove.
  const clippingPlanes = [
    new THREE.Plane(new THREE.Vector3(-1, 0, 0), min.x),
    new THREE.Plane(new THREE.Vector3(1, 0, 0), -max.x),
    new THREE.Plane(new THREE.Vector3(0, 0, -1), min.z),
    new THREE.Plane(new THREE.Vector3(0, 0, 1), -max.z),
  ]
  model.traverse((part) => {
    if (!(part instanceof THREE.Mesh)) return
    for (const material of Array.isArray(part.material) ? part.material : [part.material]) {
      material.clippingPlanes = clippingPlanes
      material.clipIntersection = true
      material.clipShadows = true
    }
  })
}
