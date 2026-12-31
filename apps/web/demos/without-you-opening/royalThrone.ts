import * as THREE from 'three'
import { theShip } from '../../src/lib/tour/blueprint'
import { BANQUET_THRONE_CUSHION } from '../../src/lib/tour/banquetThrone'
import { humanJointSlots } from '@black-whale/scene-kit/tour/humanAnimation'
import { performer } from './cast'

const dais = theShip()
  .plans.get('tier-1')!
  .structures.find(({ id }) => id === 'tier-1-banquet-hall-throne-dais')!
const height = dais.base + dais.height

function hipSupport(king: ReturnType<typeof performer>) {
  const body = king.rig.figure
  const thigh = king.rig.legs[0]!.getWorldPosition(new THREE.Vector3())
  return thigh.y - 0.096 * body.scale.y
}

function footstool(king: ReturnType<typeof performer>) {
  const feet = humanJointSlots(king.rig).feet
  const footprint = new THREE.Box3()
  for (const foot of feet) footprint.expandByObject(foot, true)
  const center = footprint.getCenter(new THREE.Vector3())
  const level = footprint.min.y + 0.005
  const base = Math.max(0.05, level - height)
  const stool = new THREE.Group()
  stool.name = 'royal-throne-footrest'
  const wood = new THREE.MeshStandardMaterial({ color: 0x63472c, roughness: 0.72 })
  const velvet = new THREE.MeshStandardMaterial({ color: 0x513b40, roughness: 0.92 })
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.74, base, 0.53), wood)
  const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.065, 0.55), velvet)
  plinth.position.y = -base / 2 - 0.0325
  cushion.position.y = -0.0325
  stool.add(plinth, cushion)
  stool.position.set(center.x, level, center.z + 0.029)
  return stool
}

export function royalThrone(scene: THREE.Scene) {
  const [x, z] = dais.at
  const king = performer({ id: 'nasubi-hui-guo-rou', position: [x, 0, z + 0.32], pose: 'seated' })
  king.update(0)
  const { radius, height: cushionY, front } = BANQUET_THRONE_CUSHION
  const cushionTop = height + cushionY + radius * Math.sqrt(1 - ((0.32 - front) / 0.61) ** 2)
  king.root.position.y += cushionTop - hipSupport(king)
  king.root.updateMatrixWorld(true)
  scene.add(king.root, footstool(king))
  return king
}
