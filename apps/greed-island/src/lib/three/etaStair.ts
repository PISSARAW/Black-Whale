import * as THREE from 'three'
import { etaRoom } from '@black-whale/island-kit/visitLayout'
import { buildEtaPassage } from '@black-whale/island-kit/three/atlasPlaces/salle-eta'
import { box } from '@black-whale/island-kit/three/props'

export function buildEtaStair() {
  const root = new THREE.Group()
  const { treads, supports, upperLanding, passage, lowerLanding } = buildEtaPassage()
  const sourceHeight = 4.65
  const tread = 0.1728
  const step = 0.215 * 0.72
  treads.scale.set(etaRoom.doorWidth / 1.73, step / 0.36, tread / 0.53)
  treads.position.set(
    -3.48 * treads.scale.x,
    13 * step + 0.008 - (sourceHeight - 0.36) * treads.scale.y,
    3.07 * 0.72 - 12 * tread - 4.82 * treads.scale.z,
  )
  supports.scale.set(0.4, etaRoom.floor / (sourceHeight - 0.26), 0.34)
  supports.position.z = -0.68
  upperLanding.scale.set(0.55, 0.32, 0.38)
  upperLanding.position.set(0, etaRoom.floor - 0.045, 0.025)
  lowerLanding.scale.set(0.55, 0.8, 0.32)
  lowerLanding.position.set(0, 0.023, 2.43)
  root.add(treads, supports, upperLanding, lowerLanding)
  const stone = new THREE.MeshStandardMaterial({ color: '#414c50', roughness: 0.92 })
  const trim = new THREE.MeshStandardMaterial({
    color: '#759c95',
    emissive: '#245c53',
    emissiveIntensity: 0.55,
  })
  const rise = 1.23
  const run = 1.59
  const slope = Math.atan2(rise, run)
  const length = Math.hypot(run, rise)
  const ceiling = box([1.28, 0.1, length], stone, [0, 3.63, 1.01])
  ceiling.rotation.x = slope
  root.add(ceiling)
  passage.position.set(-0.58, 2.71, 0.95)
  passage.rotation.x = slope
  passage.scale.set(0.11 / 0.28, 2.18 / 1.48, length / 4.6)
  root.add(passage)
  for (const side of [-1, 1]) {
    const strip = box([0.025, 0.04, length - 0.25], trim, [side * 0.518, 2.0, 0.95])
    strip.rotation.x = slope
    root.add(strip)
  }
  const wall = passage.clone()
  wall.position.x = 0.58
  root.add(wall)
  return root
}
