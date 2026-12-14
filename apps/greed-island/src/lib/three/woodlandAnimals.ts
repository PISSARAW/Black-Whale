import * as THREE from 'three'
import { createCreatureModel } from '../bestiary/models'
import { atlasKit } from './atlasKit'

export function fieldHare(tint: string) {
  const kit = atlasKit()
  const head = atlasKit()
  head.root.position.set(0, 0.30, 0.17)
  head.ovoid(tint, [0.105, 0.112, 0.14], [0, 0.033, 0.03])
  head.ovoid('#bb9c78', [0.091, 0.073, 0.105], [0, 0.004, 0.089])
  head.ovoid('#4b382d', [0.031, 0.022, 0.026], [0, 0.03, 0.175])
  const ears = [-1, 1].map((side) => {
    const ear = atlasKit()
    ear.root.position.set(side * 0.065, 0.112, -0.02)
    ear.root.rotation.z = side * -0.20
    ear.ovoid(tint, [0.038, 0.139, 0.037], [0, 0.106, 0])
    ear.ovoid('#ba8b79', [0.025, 0.10, 0.013], [0, 0.117, 0.029])
    head.ovoid('#302524', [0.025, 0.030, 0.019], [side * 0.091, 0.065, 0.09])
    head.root.add(ear.root)
    return ear.root
  })
  const body = atlasKit()
  body.ovoid(tint, [0.15, 0.167, 0.27], [0, 0.22, -0.035])
  body.ovoid('#c7ab80', [0.111, 0.087, 0.145], [0, 0.165, 0.136])
  body.ovoid('#dfceb3', [0.071, 0.065, 0.071], [0, 0.217, -0.295])
  const feet = [-1, 1].flatMap((side) =>
    [-0.16, 0.14].map((z) => body.ovoid('#826749', [0.053, 0.056, 0.106], [side * 0.092, 0.082, z])),
  )
  body.root.add(head.root)
  kit.root.add(body.root)
  kit.root.name = 'Lièvre des tourelles'
  return { root: kit.root, body: body.root, ears, feet }
}

export function woodlandOwl() {
  const root = createCreatureModel('owl')
  const letter = root.getObjectByName('letter')
  if (letter) letter.visible = false
  root.scale.setScalar(0.82)
  root.name = 'Hibou du bois des tourelles'
  const wings = ['flutter-left', 'flutter-right'].map((name) => root.getObjectByName(name)!)
  const head = root.getObjectByName('head')!
  return { root, wings, head }
}

export function owlBranch(from: THREE.Vector3, tip: THREE.Vector3) {
  const kit = atlasKit()
  const direction = tip.clone().sub(from)
  const branch = kit.tube('#624b39', 0.09, 0.16, direction.length(), from.clone().lerp(tip, 0.5).toArray(), 7)
  branch.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize())
  return kit.root
}
