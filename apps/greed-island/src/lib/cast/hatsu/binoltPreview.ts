import * as T from 'three'
import type { HumanAnimationLayer } from '@black-whale/scene-kit/tour/humanAnimation'
import {
  beam,
  paint,
  ring,
  solid,
  windowBetween,
  type CueFrame,
  type EffectBuilder,
} from './effectParts'

const snip = 0.39
const swallow = 0.79
const steel = 0xb9c0c5
const blonde = 0xe9bb70
const sampleOffset = new T.Vector3(-0.4, 0.01, 0.32)
const mouthOffset = new T.Vector3(-0.035, -0.105, 0.04)

function shearHalf(parent: T.Group, side: number) {
  const half = new T.Group()
  parent.add(half)
  const blade = new T.Shape()
  blade.moveTo(-0.02, -0.035)
  blade.lineTo(0.026, 0)
  blade.lineTo(0, 0.26)
  blade.closePath()
  const edge = new T.ExtrudeGeometry(blade, { depth: 0.012, bevelEnabled: false })
  solid(half, edge, paint(steel))
  const grip = ring(half, 0.046, paint(0x47474e))
  grip.position.set(side * 0.016, -0.09, 0.005)
  grip.scale.x = 0.71
  return half
}

function hairLock(parent: T.Group) {
  const lock = new T.Group()
  parent.add(lock)
  const strands = [
    { offset: -0.018, length: 0.096 },
    { offset: 0.002, length: 0.12 },
    { offset: 0.02, length: 0.081 },
  ]
  for (const { offset, length } of strands) {
    const strand = beam(lock, 0.007, paint(blonde))
    strand(new T.Vector3(offset, 0, 0), new T.Vector3(offset * 1.7, -length, 0.018))
  }
  return lock
}

export const scissors: EffectBuilder = ({ group }) => {
  const tool = new T.Group()
  group.add(tool)
  const leftBlade = shearHalf(tool, -1)
  const rightBlade = shearHalf(tool, 1)
  const lock = hairLock(group)
  const sample = new T.Vector3()
  const mouth = new T.Vector3()
  const grip = new T.Vector3()

  return ({ right, left, head, progress }) => {
    sample.copy(head).add(sampleOffset)
    mouth.copy(head).add(mouthOffset)
    grip.copy(right).lerp(sample, 0.74 * windowBetween(progress, 0.12, snip))
    tool.position.copy(grip)
    tool.position.y -= 0.18
    tool.rotation.set(0.36, 0.1, -0.36)
    tool.visible = progress < 0.64
    const opening = 0.44 * (1 - windowBetween(progress, snip - 0.065, snip)) + 0.02
    leftBlade.rotation.z = -opening
    rightBlade.rotation.z = opening
    lock.visible = progress >= 0.12 && progress < swallow
    lock.position
      .copy(sample)
      .lerp(left, windowBetween(progress, snip, 0.5))
      .lerp(mouth, windowBetween(progress, 0.52, swallow))
    lock.rotation.z = -0.12 * windowBetween(progress, snip, swallow)
    lock.scale.setScalar(1 - windowBetween(progress, 0.72, swallow))
  }
}

export function tasteMotion({ lift, progress }: CueFrame): HumanAnimationLayer {
  const eating = windowBetween(progress, 0.42, 0.74) * (1 - windowBetween(progress, 0.78, 0.94))
  return {
    motion(rig) {
      const [left, right] = rig.arms
      const elbows = rig.joints?.elbows
      right.rotation.x -= lift * (1 - eating)
      left.rotation.x -= 0.72 * eating
      left.rotation.z += 0.23 * eating
      if (elbows) elbows[0].rotation.x -= 1.65 * eating
    },
  }
}
