import * as THREE from 'three'
import { placeKuroroFoot } from './kuroroFootPlacement'
import type { CastModel } from '../../../src/lib/scenery/meteor-city/cast/castModel'

const { clamp, lerp, smoothstep } = THREE.MathUtils

// The last two contacts before the pause stay locked while he looks across the court.
const steps = [
  87.18, 87.53, 87.88, 88.24, 88.59, 88.94, 89.29, 89.64, 89.99, 90.34, 90.68, 91.03, 91.38, 91.73,
  92.1, 92.48, 92.84, 93.06, 94.11, 94.45, 94.81, 95.15, 95.49, 95.84, 96.19, 96.54, 96.89, 97.24,
  97.59, 97.95, 98.29, 98.65, 98.99, 99.34, 99.69, 100.04, 100.39, 100.74, 101.09, 101.43, 101.79,
  102.16, 102.52, 102.93, 103.23,
]

const travel = [
  { time: 87.1, z: 7.03, speed: -1.48 },
  { time: 90.15, z: 2.46, speed: -1.51 },
  { time: 91.57, z: 0.39, speed: -1.38 },
  { time: 92.84, z: -0.81, speed: 0 },
  { time: 93.74, z: -0.81, speed: 0 },
  { time: 94.72, z: -1.73, speed: -1.42 },
  { time: 97.45, z: -6.01, speed: -1.62 },
  { time: 100.8, z: -11.42, speed: -1.61 },
  { time: 102.37, z: -13.91, speed: -1.21 },
  { time: 103.29, z: -14.54, speed: 0 },
]

function walkZ(t: number) {
  const index = travel.findIndex((key) => key.time > t)
  if (index < 0) return travel.at(-1)!.z
  if (index === 0) return travel[0].z
  const a = travel[index - 1]
  const b = travel[index]
  const span = b.time - a.time
  const u = (t - a.time) / span
  return (
    lerp(a.z, b.z, u * u * (3 - 2 * u)) + span * u * (1 - u) * (a.speed * (1 - u) - b.speed * u)
  )
}

function walkX(t: number) {
  return -0.22 + 0.12 * smoothstep(t, 94.15, 98.8) - 0.095 * smoothstep(t, 101.05, 103.2)
}

export function walkFloor(z: number) {
  return 0.024 * (1 - smoothstep(z, -7.76, -7.3))
}

function footAnchor(t: number, side: number) {
  const x = walkX(t) + (side ? -0.084 : 0.084)
  const stagger = t === 92.84 ? 0.12 : t === 93.06 ? -0.04 : t === 102.93 ? 0.1 : 0
  const z = walkZ(t + 0.16) + stagger
  return new THREE.Vector3(x, walkFloor(z) + 0.049, z)
}

function stepOff(t: number, next: number) {
  if (t === 92.84) return 93.83
  if (t === 93.06) return 94.17
  return t + Math.min(0.415, (next - t) * 0.59)
}

function footTrack(t: number, side: number) {
  const track = steps.filter((_, index) => index % 2 === side)
  const index = Math.max(
    track.findLastIndex((step) => step <= t),
    0,
  )
  const current = track[index]
  const next = track[index + 1]
  const anchor = footAnchor(current, side)
  const off = next ? stepOff(current, next) : Infinity
  if (t <= off || !next) {
    const pitch =
      -0.102 * (1 - smoothstep(t, current, current + 0.07)) + 0.22 * smoothstep(t, off - 0.1, off)
    anchor.y += Math.max(pitch, 0) * 0.081
    return { point: anchor, yaw: Math.PI, pitch }
  }
  const u = smoothstep(t, off, next)
  anchor.lerp(footAnchor(next, side), u)
  const swing = Math.sin(Math.PI * clamp((t - off) / (next - off), 0, 1))
  anchor.y += (next < 93.1 ? 0.052 : 0.064) * swing + 0.017 * (1 - u)
  return { point: anchor, yaw: Math.PI, pitch: lerp(0.22, -0.102, u) + 0.13 * swing }
}

export function churchStepFrame(t: number) {
  const index = Math.max(
    steps.findLastIndex((step) => step <= t),
    0,
  )
  const following = steps[index + 1]
  const phase = following ? clamp((t - steps[index]) / (following - steps[index]), 0, 1) : 0
  const pause = smoothstep(t, 92.08, 92.98) * (1 - smoothstep(t, 93.73, 94.4))
  const moving = (1 - pause) * (1 - smoothstep(t, 102.67, 103.29))
  const sway = Math.cos(Math.PI * (index + phase)) * moving
  return {
    at: new THREE.Vector3(walkX(t) + 0.019 * sway, 0, walkZ(t)),
    sway,
    moving,
    bounce: 0.017 * (1 - Math.cos(phase * 2 * Math.PI)) * moving,
  }
}

export function setChurchFeet(cast: CastModel, t: number, roadOffset = 0) {
  cast.rig.legs.forEach((_, side) => {
    const target = footTrack(t, side)
    target.point.z += roadOffset
    placeKuroroFoot(cast, target, side)
  })
}
