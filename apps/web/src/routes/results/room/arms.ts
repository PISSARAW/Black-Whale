import * as T from 'three'
import { group, oval, limb, skin, cream, gold, type P } from './model'

// Wrist targets are in counter coordinates. The elbow is the intersection of
// two spheres, constrained to the outside of the torso by a pole vector.
const upperLength = 0.272,
  foreLength = 0.285
const axis = new T.Vector3(0, 0, 1)
export function solve(shoulder: T.Vector3, wrist: T.Vector3, side: number) {
  const reach = wrist.clone().sub(shoulder)
  const d = T.MathUtils.clamp(reach.length(), 0.058, upperLength + foreLength - 0.001)
  reach.normalize()
  wrist.copy(shoulder).addScaledVector(reach, d)
  const along = (upperLength ** 2 - foreLength ** 2 + d * d) / (2 * d)
  const height = Math.sqrt(Math.max(0, upperLength ** 2 - along ** 2))
  const pole = new T.Vector3(side * 0.72, -1, -0.28)
  pole.addScaledVector(reach, -pole.dot(reach)).normalize()
  return shoulder.clone().addScaledVector(reach, along).addScaledVector(pole, height)
}
function gloves(hand: T.Group, side: number) {
  oval(hand, [0, 0, 0.038], { size: [0.046, 0.026, 0.057], color: skin })
  const fingers = Array.from({ length: 4 }, (_, i) => {
    const x = (i - 1.5) * 0.021
    const base = group(hand, [x, 0, 0.073])
    const tip = group(base, [0, 0, 0.039])
    const length = 0.041 - 0.006 * Math.abs(i - 1.35)
    oval(base, [0, 0, 0.017], { size: [0.0107, 0.011, 0.029], color: skin })
    oval(tip, [0, 0, length * 0.4], { size: [0.0101, 0.01, length * 0.65], color: skin })
    return { base, tip }
  })
  const thumb = group(hand, [-side * 0.03, -0.003, 0.022])
  oval(thumb, [-side * 0.013, 0, 0.024], { size: [0.015, 0.014, 0.038], color: skin }).rotation.y =
    -side * 0.51
  oval(thumb, [-side * 0.028, -0.005, 0.06], { size: [0.013, 0.013, 0.024], color: skin })
  return (curl: number, spread: number) => {
    fingers.forEach(({ base, tip }, i) => {
      base.rotation.x = 0.07 + curl * 0.8
      base.rotation.y = (i - 1.5) * (0.05 + 0.18 * spread)
      tip.rotation.x = 0.16 + curl * 1.04
    })
    thumb.rotation.x = curl * 0.77
    thumb.rotation.y = -side * 0.36 * spread
  }
}
function sleeve(root: T.Group) {
  const upper = group(root)
  oval(upper, [0, 0, 0], { size: [0.085, 0.087, 0.085], color: cream })
  limb(
    upper,
    [
      [0, 0, 0],
      [0, 0, upperLength],
    ],
    { ra: 0.087, rb: 0.058, color: cream },
  )
  oval(upper, [0, 0, upperLength], { size: [0.06, 0.06, 0.06], color: cream })
  for (let i = 0; i < 3; i++) {
    oval(upper, [0, 0, 0.194 + i * 0.02], {
      size: [0.071, 0.071, 0.021],
      color: i === 1 ? 0xe4cdbd : cream,
    }).rotation.x = 0.1 * i
  }
  return upper
}
function forearm(root: T.Group) {
  const fore = group(root)
  limb(
    fore,
    [
      [0, 0, 0],
      [0, 0, foreLength],
    ],
    { ra: 0.055, rb: 0.034, color: skin },
  )
  limb(
    fore,
    [
      [0, 0, 0.236],
      [0, 0, 0.263],
    ],
    { ra: 0.04, rb: 0.039, color: 0x423039 },
  )
  oval(fore, [0, 0.039, 0.249], { size: [0.019, 0.008, 0.02], color: gold })
  oval(fore, [0, 0, foreLength], { size: [0.034, 0.031, 0.034], color: skin })
  return fore
}
export function arm(root: T.Group, side: number) {
  const upper = sleeve(root),
    fore = forearm(root),
    hand = group(root)
  const bend = gloves(hand, side)
  const resting = new T.Vector3(side * 0.242, 1.087, 0.34)
  const wrist = new T.Vector3(),
    shoulder = new T.Vector3()
  const target = new T.Vector3(),
    dir = new T.Vector3()
  const destination = new T.Quaternion(),
    rest = new T.Quaternion().setFromEuler(new T.Euler(0, -side * 0.19, 0))
  const eased = resting.clone()
  const rotation = rest.clone()
  let previous = 0
  function pose(
    torso: T.Object3D,
    time: number,
    pose: { point: P; angles: P; weight: number; curl?: number; spread?: number },
  ) {
    const { point, angles, weight, curl = 0, spread = 0 } = pose
    shoulder.set(side * 0.218, 1.342, 0).applyMatrix4(torso.matrixWorld)
    wrist.lerpVectors(resting, target.set(...point), weight)
    wrist.y += Math.sin(Math.PI * weight) * 0.045
    const smoothing = 1 - Math.exp(-Math.max(0, time - previous) * 21)
    previous = time
    eased.lerp(wrist, smoothing)
    wrist.copy(eased)
    const elbow = solve(shoulder, wrist, side)
    upper.position.copy(shoulder)
    upper.quaternion.setFromUnitVectors(axis, dir.subVectors(elbow, shoulder).normalize())
    fore.position.copy(elbow)
    fore.quaternion.setFromUnitVectors(axis, dir.subVectors(wrist, elbow).normalize())
    hand.position.copy(wrist)
    destination.setFromEuler(new T.Euler(...angles, 'YXZ'))
    hand.quaternion.copy(rotation.slerp(rest.clone().slerp(destination, weight), smoothing))
    bend(weight * curl, weight * spread)
  }
  return pose
}
