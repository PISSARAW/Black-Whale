import * as THREE from 'three'
import models from '../../assets/sector-models.json'
import { atlasPlaces, loadAtlasModel } from '../../atlasModels'
import type { SectorEntry } from '../../sectorAtlas'
import { box, guideSign } from '@black-whale/island-kit/three/props'
import { modelGround, type Footing } from './modelGround'

const modelIds: Readonly<Partial<Record<string, string>>> = models

export async function buildModelSector(entry: SectorEntry) {
  const id = modelIds[entry.id]
  const place = atlasPlaces.find((item) => item.id === id)
  if (!place) return
  const module = await loadAtlasModel(place.id)
  if (!module) return

  const model = module.build()
  const bounds = new THREE.Box3().setFromObject(model)
  const size = bounds.getSize(new THREE.Vector3())
  const scale = Math.min(1, 62 / Math.max(size.x, size.z))
  const center = bounds.getCenter(new THREE.Vector3())
  model.scale.setScalar(scale)
  model.position.set(-center.x * scale, 0, -center.z * scale)
  bounds.setFromObject(model)

  const root = new THREE.Group()
  root.add(model)
  const width = size.x * scale
  const depth = size.z * scale
  const apron = new THREE.MeshStandardMaterial({ color: '#81946d', roughness: 0.98 })
  const padding = 5
  for (const side of [-1, 1]) {
    root.add(
      box([width + padding * 2, 0.18, padding], apron, [0, -0.13, (side * (depth + padding)) / 2]),
      box([padding, 0.18, depth], apron, [(side * (width + padding)) / 2, -0.13, 0]),
    )
  }
  root.add(box([width, 0.18, depth], apron, [0, Math.min(-0.15, bounds.min.y - 0.15), 0]))
  const ground = modelGround(model, bounds)
  const spawn = { x: 0, y: -0.04, z: bounds.max.z + 2.25 }
  const focus = { x: 0, z: 0 }
  const exit = { x: 0, z: bounds.max.z + 3.8, width: 3.2 }
  const marker = guideSign({ label: 'Retour à l’île', arrow: '↑', width: 1.65 })
  marker.position.set(1.75, -0.04, exit.z)
  marker.rotation.y = Math.PI
  root.add(marker)
  const nodes = [{ position: focus, label: entry.name, links: [entry] }]
  return {
    root,
    spawn,
    focus,
    exit,
    nodes,
    move(from: Footing, target: { x: number; z: number }) {
      return ground.move(from, target)
    },
    cameraRange: ground.cameraRange,
  }
}
