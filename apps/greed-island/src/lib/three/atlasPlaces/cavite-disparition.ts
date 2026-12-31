import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

type Kit = ReturnType<typeof atlasKit>

const plateOutline = [
  [-8.4, -5.7],
  [8.4, -5.7],
  [9.5, -4.6],
  [9.5, 5.2],
  [8.4, 6.3],
  [-8.4, 6.3],
  [-9.5, 5.2],
  [-9.5, -4.6],
] as const

function plate(scale: number, depth: number) {
  const shape = new THREE.Shape(
    plateOutline.map(([x, z]) => new THREE.Vector2(x * scale, -z * scale)),
  )
  return new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false }).rotateX(-Math.PI / 2)
}

function threshold({ mesh, ovoid }: Kit) {
  const outline = new THREE.Shape()
    .moveTo(-3.55, 0)
    .lineTo(-3.17, 1.43)
    .lineTo(-2.51, 2.6)
    .lineTo(-1.43, 3.54)
    .lineTo(0.16, 3.93)
    .lineTo(1.7, 3.46)
    .lineTo(2.49, 2.81)
    .lineTo(3.2, 1.31)
    .lineTo(3.5, 0)
    .lineTo(1.25, 0)
    .lineTo(1.1, 1.45)
    .lineTo(0.61, 2.22)
    .lineTo(-0.2, 2.39)
    .lineTo(-0.87, 2.02)
    .lineTo(-1.28, 1.33)
    .lineTo(-1.39, 0)
    .closePath()

  const opening = new THREE.Shape()
    .moveTo(-1.43, 0)
    .lineTo(-1.43, 1.45)
    .lineTo(-0.92, 2.15)
    .lineTo(-0.2, 2.5)
    .lineTo(0.75, 2.35)
    .lineTo(1.27, 1.5)
    .lineTo(1.45, 0)
    .closePath()

  mesh(
    'rive-rocheuse',
    () =>
      new THREE.ExtrudeGeometry(outline, {
        depth: 2.15,
        bevelThickness: 0.15,
        bevelSize: 0.12,
        bevelSegments: 1,
      }),
    { color: '#645f58', at: [0, 0.1, -4.65] },
  ).name = 'Seuil rocheux'
  mesh('ombre', () => new THREE.ShapeGeometry(opening), {
    color: '#171c1b',
    at: [0, 0, -3.48],
  }).name = 'Intérieur dans l’ombre'

  ovoid('#807464', [2.4, 1.01, 1.46], { at: [-1.34, 2.89, -3.64], angular: true }).rotation.z = 0.32
  ovoid('#554f4b', [1.32, 1.93, 1.19], { at: [-2.7, 1.1, -3.1], angular: true }).rotation.z = -0.29
  ovoid('#796d60', [1.18, 1.57, 1.02], { at: [2.56, 1.3, -3.11], angular: true }).rotation.z = 0.32
  ovoid('#837565', [1.11, 0.54, 0.83], { at: [2.48, 0.38, -1.65], angular: true }).rotation.y = 0.37
  ovoid('#746658', [0.85, 0.38, 0.7], { at: [-2.67, 0.24, -1.65], angular: true }).rotation.y =
    -0.28
}

function arrow(
  { box }: Kit,
  { from, to, color }: { from: THREE.Vector3; to: THREE.Vector3; color: string },
) {
  const direction = to.clone().sub(from).normalize()
  const across = new THREE.Vector3(-direction.z, 0, direction.x)
  const shaftLength = from.distanceTo(to)
  for (let distance = 0.24; distance < shaftLength - 0.74; distance += 0.54) {
    const dash = from.clone().addScaledVector(direction, distance)
    box(color, [0.32, 0.055, 0.1], [dash.x, dash.y, dash.z]).rotation.y = Math.atan2(
      -direction.z,
      direction.x,
    )
  }
  for (const sign of [-1, 1]) {
    const end = to
      .clone()
      .addScaledVector(direction, -0.45)
      .addScaledVector(across, sign * 0.21)
    const arm = to.clone().sub(end)
    const midpoint = end.lerp(to, 0.5)
    box(color, [arm.length(), 0.055, 0.11], [midpoint.x, midpoint.y, midpoint.z]).rotation.y =
      Math.atan2(-arm.z, arm.x)
  }
}

function destination(kit: Kit, x: number, z: number) {
  const { tube } = kit
  tube({ color: '#313e37', top: 1.76, bottom: 1.83, height: 0.24, at: [x, 0.12, z], sides: 36 })
  tube({ color: '#a08a69', top: 1.65, bottom: 1.69, height: 0.09, at: [x, 0.285, z], sides: 36 })
  tube({ color: '#736653', top: 1.52, bottom: 1.56, height: 0.055, at: [x, 0.35, z], sides: 36 })
  tube({
    color: '#a18c6c',
    top: 1.3,
    bottom: 1.36,
    height: 0.05,
    at: [x, 0.39, z],
    sides: 36,
  }).name = 'Repère de lieu désert'

  const passage = new THREE.Vector3(Math.sign(x) * 0.55, 0.04, -1.63)
  const center = new THREE.Vector3(x, 0.04, z)
  const direction = center.clone().sub(passage).normalize()
  const across = new THREE.Vector3(-direction.z, 0, direction.x).multiplyScalar(Math.sign(x))
  const rim = center.clone().addScaledVector(direction, -1.98)
  arrow(kit, {
    from: passage.clone().addScaledVector(across, 0.29),
    to: rim.clone().addScaledVector(across, 0.29),
    color: '#e2c283',
  })
  arrow(kit, {
    from: rim.clone().addScaledVector(across, -0.26),
    to: passage.clone().addScaledVector(across, -0.26),
    color: '#9ccbb5',
  })
}

export function build(): THREE.Group {
  const kit = atlasKit()
  const { root, mesh } = kit
  root.name = 'Cavité de la disparition · maquette conceptuelle'

  mesh('socle', () => plate(1, 0.57), { color: '#33443f', at: [0, -0.71, 0] })
  mesh('filet', () => plate(0.987, 0.08), { color: '#9c8058', at: [0, -0.14, 0] })
  mesh('surface', () => plate(0.976, 0.06), { color: '#49584e', at: [0, -0.06, 0] })
  threshold(kit)

  // Les médaillons et les flèches figurent des destinations anonymes et le retour possible.
  destination(kit, -5.95, 3.5)
  destination(kit, 5.95, 3.5)

  return root
}
