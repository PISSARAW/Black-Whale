import * as THREE from 'three'
import { box } from '@black-whale/island-kit/three/props'

type Door = { axis: 'x' | 'z'; x: number; z: number; opening: number; height: number }
type Profile = { ceiling: number; wall: THREE.Material; trim: THREE.Material }

export function interiorPortal(door: Door, { ceiling, wall, trim }: Profile) {
  const { axis, x, z, opening, height } = door
  const root = new THREE.Group()
  root.position.set(x, 0, z)
  root.rotation.y = axis === 'x' ? Math.PI / 2 : 0
  const radius = opening / 2 + 0.035
  const rise = Math.min(0.82, radius * 0.68)
  const spring = height - rise
  const lintel = new THREE.Shape()
    .moveTo(-radius, spring)
    .lineTo(-radius, ceiling)
    .lineTo(radius, ceiling)
    .lineTo(radius, spring)
    .absellipse(0, spring, radius, rise, 0, Math.PI, false, 0)
    .closePath()
  const band = new THREE.Shape().absellipse(
    0,
    spring,
    radius + 0.15,
    rise + 0.15,
    0,
    Math.PI,
    false,
    0,
  )
  band.lineTo(-radius, spring).absellipse(0, spring, radius, rise, Math.PI, 0, true, 0).closePath()
  for (const [shape, material, depth] of [
    [lintel, wall, 0.23],
    [band, trim, 0.43],
  ] as const) {
    const mesh = new THREE.Mesh(
      new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: false,
        curveSegments: 24,
      }),
      material,
    )
    mesh.position.z = -depth / 2
    mesh.castShadow = true
    mesh.receiveShadow = true
    root.add(mesh)
  }
  for (const side of [-1, 1]) {
    root.add(
      box([0.16, spring, 0.39], trim, [side * (radius + 0.08), spring / 2, 0]),
      box([0.21, 0.16, 0.46], trim, [side * (radius + 0.08), spring - 0.04, 0]),
      box([0.21, 0.19, 0.46], trim, [side * (radius + 0.08), 0.095, 0]),
    )
  }
  return root
}
