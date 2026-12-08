import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)

function cabinetPart(options: { size: THREE.Vector3; at?: THREE.Vector3; color: number }) {
  const { size, at, color } = options
  const geometry = new RoundedBoxGeometry(
    size.x,
    size.y,
    size.z,
    3,
    0.17 * Math.min(size.x, size.y, size.z),
  )
  const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color, roughness: 0.71 }))
  if (at) mesh.position.copy(at)
  return mesh
}

function handset() {
  const root = new THREE.Group()
  root.name = 'room-1010-telephone-handset'
  root.add(cabinetPart({ size: v(0.052, 0.247, 0.044), color: 0x29282a }))
  for (const y of [-0.106, 0.106]) {
    root.add(cabinetPart({ size: v(0.086, 0.07, 0.057), at: v(0, y, 0.012), color: 0x323033 }))
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.031, 0.031, 0.004, 20),
      new THREE.MeshStandardMaterial({ color: 0x1a1a20, roughness: 0.82 }),
    )
    cap.position.set(0, y, 0.043)
    cap.rotation.x = Math.PI / 2
    root.add(cap)
  }
  return root
}

function base() {
  const root = new THREE.Group()
  root.name = 'room-1010-telephone-base'
  root.add(cabinetPart({ size: v(0.295, 0.063, 0.215), at: v(0, 0.033, 0), color: 0x393639 }))
  for (const x of [-0.107, 0.107])
    root.add(
      cabinetPart({ size: v(0.061, 0.036, 0.075), at: v(x, 0.073, -0.045), color: 0x2e2d30 }),
    )
  for (const x of [-0.048, -0.015, 0.018, 0.051]) {
    for (const z of [0.017, 0.05, 0.083])
      root.add(cabinetPart({ size: v(0.022, 0.008, 0.022), at: v(x, 0.067, z), color: 0xa49d8d }))
  }
  return root
}

export function roomPhone() {
  const housing = base()
  const receiver = handset()
  const cord = new THREE.Mesh(
    new THREE.BufferGeometry(),
    new THREE.MeshStandardMaterial({ color: 0x242327, roughness: 0.82 }),
  )
  housing.position.set(-5.34, 0.763, 1.152)
  housing.rotation.y = -0.17
  const restRotation = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -Math.PI / 2))
  restRotation.premultiply(
    new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, housing.rotation.y, 0, 'YXZ')),
  )
  const rest = housing.localToWorld(v(0.0, 0.112, -0.045))
  function hang() {
    const from = housing.localToWorld(v(0.123, 0.037, 0.072))
    const to = receiver.localToWorld(v(0, -0.138, -0.014))
    const lip = housing.localToWorld(v(0.14, 0.052, 0.176))
    const midpoint = lip
      .clone()
      .lerp(to, 0.51)
      .add(v(0.14, -0.18, 0.13))
    const centre = new THREE.CatmullRomCurve3([from, lip, midpoint, to])
    const coils = Array.from({ length: 75 }, (_, i) => {
      const at = i / 74
      const p = centre.getPoint(at)
      const tangent = centre.getTangent(at).normalize()
      const a = tangent
        .clone()
        .cross(v(0, 0, 1))
        .normalize()
      const b = tangent.clone().cross(a).normalize()
      const phase = at * 16 * Math.PI
      const radius = 0.013 * Math.sin(Math.PI * at) ** 0.43
      return p
        .addScaledVector(a, radius * Math.cos(phase))
        .addScaledVector(b, radius * Math.sin(phase))
    })
    cord.geometry.dispose()
    cord.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coils), 92, 0.0042, 5, false)
  }
  return { housing, receiver, cord, rest, restRotation, hang }
}
