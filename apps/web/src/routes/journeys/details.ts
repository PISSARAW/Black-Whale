import * as THREE from 'three'
import { humanAnimationRig } from '@black-whale/scene-kit/tour/humanAnimation'
import type { buildHumanFigure } from '@black-whale/scene-kit/tour/humanFigure'

// Small, static details belonging to the current beat, disposed with the cast.
type Figure = ReturnType<typeof buildHumanFigure>
function solid(geometry: THREE.BufferGeometry, color: number) {
  return new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide }))
}

export function sprout(model: Figure) {
  const rig = humanAnimationRig(model.turns)
  if (!rig) return
  rig.arms.forEach((arm, i) => {
    arm.rotation.x = -0.76
    arm.rotation.z = i === 0 ? 0.12 : -0.12
    model.joints.elbows[i].rotation.x = -1.24
  })
  const cup = new THREE.Group()
  const glass = solid(new THREE.CylinderGeometry(0.102, 0.08, 0.2, 18, 1, true), 0xb6eff8)
  glass.material.transparent = true
  glass.material.opacity = 0.5
  const rim = solid(new THREE.TorusGeometry(0.102, 0.008, 6, 24), 0xe0f6ff)
  rim.rotation.x = Math.PI / 2
  rim.position.y = 0.1
  const seed = solid(new THREE.SphereGeometry(0.05, 10, 8), 0xb57634)
  seed.position.y = -0.054
  const stem = solid(new THREE.CylinderGeometry(0.008, 0.012, 0.27, 7), 0x6bb73e)
  stem.position.y = 0.084
  cup.add(glass, rim, seed, stem)
  for (const sign of [-1, 1]) {
    const leaf = solid(new THREE.SphereGeometry(0.055, 9, 7), 0x94d343)
    leaf.scale.set(1.55, 0.29, 0.69)
    leaf.rotation.z = sign * 0.5
    leaf.position.set(sign * 0.061, 0.21 + sign * 0.026, 0)
    cup.add(leaf)
  }
  cup.position.set(0, 1.17, 0.48)
  model.root.add(cup)
}

export function collar(model: Figure) {
  for (const angle of [0, 0.9, 1.8, 2.7]) {
    const band = solid(new THREE.TorusGeometry(0.13, 0.022, 6, 18, Math.PI * 0.83), 0xf6f2dc)
    band.rotation.set(Math.PI / 2, angle * 0.09, angle)
    band.position.y = 1.48 + angle * 0.045
    model.root.add(band)
  }
}
