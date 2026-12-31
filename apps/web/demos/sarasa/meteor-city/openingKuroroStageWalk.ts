import * as THREE from 'three'
import { settleOn } from '../../succession-opening/onirique/contact'
import type { CastModel } from '../../../src/lib/scenery/meteor-city/cast/castModel'
import { placeKuroroFoot } from './kuroroFootPlacement'
import { accent } from './openingInvitationMotion'

const { clamp, lerp, smoothstep } = THREE.MathUtils
const stageFloor = 1.06
const ankleHeight = 0.035
const contacts = [5.82, 6.2, 6.58, 6.96, 7.34, 7.71, 8.1, 8.49, 8.88]
const path = [
  { t: 5.79, x: -6.31, speed: 1.05 },
  { t: 6.49, x: -5.53, speed: 1.2 },
  { t: 7.78, x: -3.98, speed: 1.08 },
  { t: 8.46, x: -3.37, speed: 0.6 },
  { t: 8.92, x: -3.2, speed: 0 },
]

function stagePosition(t: number) {
  const index = path.findIndex((key) => key.t > t)
  const end = path[path.length - 1]
  let x = end.x
  if (index > 0) {
    const [a, b] = [path[index - 1], path[index]]
    const dt = b.t - a.t
    const u = (t - a.t) / dt
    x = lerp(a.x, b.x, u * u * (3 - 2 * u)) + dt * u * (1 - u) * (a.speed * (1 - u) - b.speed * u)
  } else if (index === 0) {
    x = path[0].x
  }
  const shorter = lerp(end.x, x, 0.82)
  return new THREE.Vector3(shorter, stageFloor, -10.21 + 0.36 * smoothstep(shorter, -5.72, -3.2))
}

function stagedHeading(t: number) {
  return lerp(1.43, 0.3, smoothstep(t, 8.09, 8.96))
}

function anchor(t: number, side: number) {
  const lastSteps = smoothstep(t, 8.1, 8.86)
  const yaw = stagedHeading(t + 0.11)
  const point = stagePosition(t + lerp(0.187, 0.06, lastSteps))
  const width = side ? 0.086 : -0.086
  const forward = (side ? 0.049 : -0.042) * lastSteps
  point.add(
    new THREE.Vector3(width, ankleHeight, forward).applyAxisAngle(THREE.Object3D.DEFAULT_UP, yaw),
  )
  return { point, yaw, pitch: 0 }
}

function rollFoot(at: ReturnType<typeof anchor>, pitch: number, pivot: number) {
  const base = new THREE.Vector3(0, -ankleHeight, pivot)
  const turned = base.clone().applyAxisAngle(new THREE.Vector3(1, 0, 0), pitch)
  at.point.add(base.sub(turned).applyAxisAngle(THREE.Object3D.DEFAULT_UP, at.yaw))
  at.pitch = pitch
}

function footTrack(t: number, side: number) {
  const stamps = contacts.filter((_, index) => index % 2 === side)
  const index = Math.max(
    0,
    stamps.findLastIndex((stamp) => stamp <= t),
  )
  const strike = stamps[index]
  const next = stamps[index + 1]
  const at = anchor(strike, side)
  const heel = -0.13 * (1 - smoothstep(t, strike, strike + 0.083))
  if (!next) {
    rollFoot(at, heel, -0.048)
    return at
  }
  const pushOff = strike + (next - strike) * 0.61
  if (t <= pushOff) {
    const push = 0.21 * smoothstep(t, pushOff - 0.1, pushOff)
    rollFoot(at, heel + push, heel < 0 ? -0.048 : 0.079)
    return at
  }
  const u = clamp((t - pushOff) / (next - pushOff), 0, 1)
  const land = anchor(next, side)
  const slide = smoothstep(u, 0, 1)
  at.point.lerp(land.point, slide)
  at.point.y += 0.041 * Math.sin(Math.PI * u) ** 1.24
  at.yaw = lerp(at.yaw, land.yaw, slide)
  rollFoot(at, lerp(0.21, -0.13, slide), lerp(0.079, -0.048, slide))
  return at
}

function bendForSupport(cast: CastModel, feet: ReturnType<typeof footTrack>[]) {
  const { model, rig } = cast
  let drop = 0
  for (const [side, { point }] of feet.entries()) {
    const hip = rig.legs[side].getWorldPosition(new THREE.Vector3())
    const knee = rig.knees[side].getWorldPosition(new THREE.Vector3())
    const ankle = model.joints.feet[side].getWorldPosition(new THREE.Vector3())
    const span = hip.distanceTo(knee) + knee.distanceTo(ankle) - 0.003
    const horizontal = Math.hypot(point.x - hip.x, point.z - hip.z)
    const ceiling = point.y + Math.sqrt(Math.max(0, span * span - horizontal * horizontal))
    drop = Math.max(drop, hip.y - ceiling)
  }
  model.root.position.y -= drop
}

export function walkToStageMicrophone(cast: CastModel, t: number) {
  const { model } = cast
  const beat = Math.max(
    0,
    contacts.findLastIndex((time) => time <= t),
  )
  const strike = contacts[beat]
  const next = contacts[beat + 1] ?? strike + 0.39
  const phase = clamp((t - strike) / (next - strike), 0, 1)
  const active = 1 - smoothstep(t, 8.14, 8.94)
  const swing = Math.cos(Math.PI * (beat + phase)) * active
  const settle = accent(t, [8.4, 8.73, 8.87, 9.2])
  const at = stagePosition(t)
  at.z += 0.016 * swing
  model.root.position.copy(at)
  model.root.rotation.y = stagedHeading(t)
  model.animate(340 + t, 'idle', {
    motion(rig) {
      rig.figure.rotation.x += 0.028 * active - 0.022 * settle
      rig.torso.rotation.y += 0.069 * swing
      rig.torso.rotation.z += 0.03 * swing
      rig.head.rotation.y -= 0.056 * swing
      for (const [side, signed] of [-1, 1].entries()) {
        rig.arms[side].rotation.set(-0.15 + signed * 0.29 * swing, 0, 0.12 * signed)
        model.joints.elbows[side].rotation.x = -0.3 - 0.08 * signed * swing
      }
    },
  })
  settleOn(model.root, model.joints.feet, stageFloor)
  model.root.position.y -= 0.017 * active * Math.cos(Math.PI * phase) ** 2 + 0.016 * settle
  const feet = [footTrack(t, 0), footTrack(t, 1)]
  bendForSupport(cast, feet)
  feet.forEach((foot, side) => placeKuroroFoot(cast, foot, side))
}
