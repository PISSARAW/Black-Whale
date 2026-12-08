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
  const length = [.33, .48, .56, .52, .39][index]!
  const width = thumb ? .074 : .052
  const root = new THREE.Group()
  root.position.set((index - 2.17) * .111, thumb ? .003 : .161 + length * .095, 0)
  root.rotation.z = thumb ? .71 : (2.45 - index) * .10
  const middle = new THREE.Group()
  middle.position.y = length * .42
  const end = new THREE.Group()
  end.position.y = length * .35
  oval(root, v(0, length * .215, 0), v(width, length * .29, width * .69))
  oval(middle, v(0, length * .16, 0), v(width * .75, length * .22, width * .56))
  const tip = new THREE.Mesh(taper, ink)
  tip.scale.set(width * .66, length * .33, width * .66)
  tip.position.y = length * .14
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
  oval(palm, v(0, -.033, 0), v(.227, .259, .088))
  oval(palm, v(-.009, -.241, -.014), v(.123, .167, .069))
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
      const reaches = ease(-.09, 1.83, elapsed)
      const strain = .075 * Math.sin(5.9 * elapsed + mark.at) * reaches
      root.visible = elapsed > -.09
      palm.position.copy(mark.edge).lerp(mark.aim, reaches)
      palm.position.addScaledVector(direction, -.33 + strain)
      const span = palm.position.clone().sub(mark.edge)
      arm.position.copy(mark.edge).addScaledVector(span, .48)
      arm.scale.set(.108 * mark.size, .16 + .57 * span.length(), .066 * mark.size)
      mist.quaternion.copy(arm.quaternion)
      mist.position.copy(arm.position).addScaledVector(direction, -0.14)
      mist.scale.copy(arm.scale).multiply(v(2.2, 1.58, 2.6))
      const grab = ease(.13, 1.42, elapsed)
      digits.forEach(({ root, middle, end }, index) => {
        const curl = .20 * Math.sin(elapsed * 5.8 - index * .84) + .82 * grab
        root.rotation.x = -.19 - .48 * curl
        middle.rotation.x = -.33 - .91 * curl
        end.rotation.x = -.23 - .60 * curl
      })
    },
  }
}

export function escapeHands(scene: THREE.Scene, afterOpening = false) {
  const marks = [
    { edge: v(-1.62, 1.24, -2.29), aim: v(-.87, 1.45, -2.01), at: 9.96, roll: .5, size: .73 },
    { edge: v(1.87, .80, -1.91), aim: v(.88, 1.06, -1.64), at: 11.5, roll: 2.8, size: .95 },
    { edge: v(-1.07, -.28, -1.84), aim: v(-.53, .73, -1.83), at: 11.92, roll: 1.38, size: .86 },
    { edge: v(1.47, 2.47, -1.38), aim: v(.68, 1.54, -1.43), at: 12.16, roll: -.4, size: .88 },
    { edge: v(-1.18, 2.41, -1.83), aim: v(-.53, 1.64, -1.75), at: 12.43, roll: 2.3, size: .93 },
    { edge: v(.18, -.25, -2.13), aim: v(.46, .93, -1.88), at: 13.22, roll: .6, size: .80 },
    { edge: v(2.31, .13, .39), aim: v(1.88, .49, .26), at: 17.48, roll: 1.5, size: .70 },
    { edge: v(1.92, 2.46, .30), aim: v(1.78, 1.67, .26), at: 17.48, roll: -.4, size: .84 },
  ]
  if (afterOpening) marks.push(
    { edge: v(2.35, 1.78, -.11), aim: v(2.03, 1.11, -.49), at: 20.53, roll: -.8, size: .80 },
    { edge: v(1.82, .21, -1.20), aim: v(1.95, .62, -.65), at: 22.83, roll: .8, size: .63 },
  )
  const hands = marks.map(shadowHand)
  scene.add(...hands.map(({ root }) => root))
  return (t: number) => hands.forEach(({ pose }) => pose(t))
}
