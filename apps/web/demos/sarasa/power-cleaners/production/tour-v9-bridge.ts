import * as T from 'three'
import { part } from './tour-pose'
import { ease, grounded, v } from './tour-v4-rig'

const cycle = [
  [
    [0, 0.23, 0.59],
    [0.41, 0.65, 1.12],
    [0.86, 1, 0.73],
  ],
  [
    [0.18, 0.43, 1.09],
    [0.63, 0.88, 1.35],
  ],
]

function bridgeStep(options: { side: number; progress: number; gait: number }) {
  const { side, progress, gait } = options
  let forward = 0
  let lift = 0
  for (const [from, to, length] of cycle[side]) {
    const swing = ease(progress, from, to)
    forward += length * swing
    lift += 0.16 * Math.sin(swing * Math.PI) * gait
  }
  return v(T.MathUtils.clamp(forward, 2.44 * progress - 0.3, 2.44 * progress + 0.3), lift, 0)
}

export function bridgeStride(orange: T.Object3D, deck: T.Vector3) {
  orange.position.copy(deck).add(v(-1.39, 0.09, -0.19))
  orange.rotation.set(0, 1.45, 0, 'YXZ')
  const joints = ['left', 'right'].map((side) => ({
    arm: part(orange, 'shoulder-' + side)!,
    elbow: part(orange, 'elbow-' + side)!,
    hip: part(orange, 'hip-' + side)!,
    knee: part(orange, 'knee-' + side)!,
    foot: part(orange, 'foot-' + side)!,
  }))
  for (const { hip, knee, foot } of joints) {
    hip.rotation.set(0, 0, 0)
    knee.rotation.set(0, 0, 0)
    foot.rotation.set(0, 0, 0)
  }
  const body = grounded(orange, deck.y + 0.028)
  return (time: number) => {
    const run = ease(time, 0.24, 1.02)
    const gait = ease(time, 0.24, 0.38) * (1 - ease(time, 0.88, 1.05))
    body.rest()
    orange.position.x += 2.44 * run
    orange.position.y += (0.008 + 0.056 * Math.sin(run * Math.PI * 4) ** 2) * gait
    orange.rotation.x += 0.11 * gait
    for (const [side, { arm, elbow }] of joints.entries()) {
      const swing = 0.65 * Math.sin(4 * Math.PI * run + side * Math.PI) * gait
      arm.rotation.set(-0.15 - swing, 0, side ? 0.15 : -0.15)
      elbow.rotation.set(-0.24 - 0.47 * gait, 0, 0)
    }
    body.settle(joints.map((_, side) => bridgeStep({ side, progress: run, gait })))
  }
}

export function bridgeLocks(deck: T.Mesh) {
  const brass = new T.MeshStandardMaterial({
    color: 0xe7a542,
    metalness: 0.58,
    roughness: 0.38,
    emissive: 0xb75819,
  })
  const timer = new T.MeshStandardMaterial({
    color: 0xffc864,
    emissive: 0xffa049,
    emissiveIntensity: 0,
  })
  const clamp = new T.BoxGeometry(0.19, 0.045, 0.32)
  for (const x of [-1.04, 1.04]) {
    const shoe = new T.Mesh(clamp, brass)
    shoe.position.set(x, 0.044, 0.88)
    const lock = new T.Mesh(new T.BoxGeometry(0.07, 0.055, 0.068), timer)
    lock.position.set(x, 0.07, 0.87)
    deck.add(shoe, lock)
  }
  return (time: number) => {
    timer.emissiveIntensity = 2.5 * ease(time, 0.23, 0.34) * (1 - ease(time, 0.48, 0.81))
  }
}
