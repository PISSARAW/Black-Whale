import * as THREE from 'three'
import { ease } from './cast'
import { clawInk, wristMist } from './shadowHandMaterial'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const ink = clawInk
const vein = new THREE.SphereGeometry(1, 11, 8)
const taper = new THREE.ConeGeometry(1, 1, 10)
const up = v(0, 1, 0)
type Mark = { edge: THREE.Vector3; aim: THREE.Vector3; at: number; roll: number; size: number }

function oval(parent: THREE.Object3D, at: THREE.Vector3, scale: THREE.Vector3) {
  const mesh = new THREE.Mesh(vein, ink)
  mesh.scale.copy(scale)
  mesh.position.copy(at)
  parent.add(mesh)
}

function finger(palm: THREE.Group, index: number) {
  const thumb = index === 0
  const length = [0.33, 0.48, 0.56, 0.52, 0.39][index]!
  const width = thumb ? 0.074 : 0.052
  const root = new THREE.Group()
  root.position.set((index - 2.17) * 0.111, thumb ? 0.003 : 0.161 + length * 0.095, 0)
  root.rotation.z = thumb ? 0.71 : (2.45 - index) * 0.1
  const middle = new THREE.Group()
  middle.position.y = length * 0.42
  const end = new THREE.Group()
  end.position.y = length * 0.35
  oval(root, v(0, length * 0.215, 0), v(width, length * 0.29, width * 0.69))
  oval(middle, v(0, length * 0.16, 0), v(width * 0.75, length * 0.22, width * 0.56))
  const tip = new THREE.Mesh(taper, ink)
  tip.scale.set(width * 0.66, length * 0.33, width * 0.66)
  tip.position.y = length * 0.14
  end.add(tip)
  root.add(middle)
  middle.add(end)
  palm.add(root)
  return { root, middle, end }
}

function shadowHand(mark: Mark) {
  const root = new THREE.Group()
  const arm = new THREE.Mesh(vein, ink)
  const palm = new THREE.Group()
  const mist = new THREE.Mesh(vein, wristMist)
  mist.renderOrder = 2
  root.add(arm, palm, mist)
  oval(palm, v(0, -0.033, 0), v(0.227, 0.259, 0.088))
  oval(palm, v(-0.009, -0.241, -0.014), v(0.123, 0.167, 0.069))
  const digits = Array.from({ length: 5 }, (_, index) => finger(palm, index))
  const direction = mark.aim.clone().sub(mark.edge).normalize()
  palm.quaternion.setFromUnitVectors(up, direction)
  palm.rotateY(mark.roll)
  palm.scale.setScalar(mark.size)
  arm.quaternion.setFromUnitVectors(up, direction)
  return {
    root,
    pose(t: number) {
      const elapsed = t - mark.at
      const reaches = ease(-0.09, 1.83, elapsed)
      const strain = 0.075 * Math.sin(5.9 * elapsed + mark.at) * reaches
      root.visible = elapsed > -0.09
      palm.position.copy(mark.edge).lerp(mark.aim, reaches)
      palm.position.addScaledVector(direction, -0.33 + strain)
      const span = palm.position.clone().sub(mark.edge)
      arm.position.copy(mark.edge).addScaledVector(span, 0.48)
      arm.scale.set(0.108 * mark.size, 0.16 + 0.57 * span.length(), 0.066 * mark.size)
      mist.quaternion.copy(arm.quaternion)
      mist.position.copy(arm.position).addScaledVector(direction, -0.14)
      mist.scale.copy(arm.scale).multiply(v(2.2, 1.58, 2.6))
      const grab = ease(0.13, 1.42, elapsed)
      digits.forEach(({ root, middle, end }, index) => {
        const curl = 0.2 * Math.sin(elapsed * 5.8 - index * 0.84) + 0.82 * grab
        root.rotation.x = -0.19 - 0.48 * curl
        middle.rotation.x = -0.33 - 0.91 * curl
        end.rotation.x = -0.23 - 0.6 * curl
      })
    },
  }
}

export function escapeHands(scene: THREE.Scene, afterOpening = false) {
  const marks = [
    { edge: v(-1.62, 1.24, -2.29), aim: v(-0.87, 1.45, -2.01), at: 9.96, roll: 0.5, size: 0.73 },
    { edge: v(1.87, 0.8, -1.91), aim: v(0.88, 1.06, -1.64), at: 11.5, roll: 2.8, size: 0.95 },
    { edge: v(-1.07, -0.28, -1.84), aim: v(-0.53, 0.73, -1.83), at: 11.92, roll: 1.38, size: 0.86 },
    { edge: v(1.47, 2.47, -1.38), aim: v(0.68, 1.54, -1.43), at: 12.16, roll: -0.4, size: 0.88 },
    { edge: v(-1.18, 2.41, -1.83), aim: v(-0.53, 1.64, -1.75), at: 12.43, roll: 2.3, size: 0.93 },
    { edge: v(0.18, -0.25, -2.13), aim: v(0.46, 0.93, -1.88), at: 13.22, roll: 0.6, size: 0.8 },
    { edge: v(2.31, 0.13, 0.39), aim: v(1.88, 0.49, 0.26), at: 17.48, roll: 1.5, size: 0.7 },
    { edge: v(1.92, 2.46, 0.3), aim: v(1.78, 1.67, 0.26), at: 17.48, roll: -0.4, size: 0.84 },
  ]
  if (afterOpening)
    marks.push(
      { edge: v(2.35, 1.78, -0.11), aim: v(2.03, 1.11, -0.49), at: 20.53, roll: -0.8, size: 0.8 },
      { edge: v(1.82, 0.21, -1.2), aim: v(1.95, 0.62, -0.65), at: 22.83, roll: 0.8, size: 0.63 },
    )
  const hands = marks.map(shadowHand)
  scene.add(...hands.map(({ root }) => root))
  return (t: number) => hands.forEach(({ pose }) => pose(t))
}
