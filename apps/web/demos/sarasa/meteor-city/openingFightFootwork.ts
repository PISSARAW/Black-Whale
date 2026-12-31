import * as THREE from 'three'
import type { CastModel } from '../../../src/lib/scenery/meteor-city/cast/castModel'
import { placeKuroroFoot } from './kuroroFootPlacement'

type Mark = readonly [lift: number, land: number, x: number, z: number, yaw: number]
type Track = readonly Mark[]
type Load = readonly [t: number, weight: number, drop: number]

const uvoFeet: readonly [Track, Track] = [
  [
    [0, 0, -1.78, -0.87, 0.82],
    [54.51, 54.76, -1.88, -0.73, 1.33],
    [55.44, 55.66, -1.43, -1.04, 2.72],
  ],
  [
    [0, 0, -1.39, -0.71, 1.02],
    [53.73, 53.99, -1.22, -0.64, 1.17],
    [54.93, 55.19, -1.57, -0.59, 2.15],
    [55.21, 55.43, -1.8, -0.54, 2.89],
    [56.04, 56.4, -2.1, -0.69, 3.08],
  ],
]
const franklinFeet: readonly [Track, Track] = [
  [
    [0, 0, -0.76, -0.34, -1.98],
    [54.56, 54.8, -0.91, -0.47, -2.04],
    [55.33, 55.59, -0.42, -0.48, -3.05],
    [56.0, 56.32, -0.18, -0.44, -3.15],
  ],
  [
    [0, 0, -0.41, -0.05, -2.0],
    [54.09, 54.3, -0.25, 0.04, -2.02],
    [55.05, 55.29, -0.91, -0.94, -2.69],
  ],
]

// Weight on foot zero and pelvis compression during loading, extension and recovery.
const uvoLoad: readonly Load[] = [
  [53.4, 0.49, 0.025],
  [53.73, 0.93, 0.085],
  [53.99, 0.3, 0.045],
  [54.08, 0.21, 0.018],
  [54.35, 0.31, 0.045],
  [54.62, 0.17, 0.06],
  [54.86, 0.36, 0.07],
  [55.06, 0.93, 0.11],
  [55.36, 0.72, 0.08],
  [55.46, 0.19, 0.075],
  [55.65, 0.28, 0.052],
  [55.72, 0.57, 0.074],
  [55.82, 0.69, 0.176],
  [55.96, 0.79, 0.159],
  [56.14, 0.93, 0.123],
  [56.36, 0.93, 0.119],
  [56.45, 0.33, 0.136],
  [56.7, 0.46, 0.07],
]
const franklinLoad: readonly Load[] = [
  [53.4, 0.45, 0.036],
  [53.94, 0.58, 0.08],
  [54.16, 0.86, 0.09],
  [54.34, 0.16, 0.076],
  [54.65, 0.1, 0.11],
  [54.86, 0.85, 0.025],
  [55.09, 0.88, 0.047],
  [55.36, 0.14, 0.1],
  [55.59, 0.35, 0.061],
  [55.72, 0.49, 0.079],
  [55.83, 0.29, 0.181],
  [55.97, 0.15, 0.158],
  [56.13, 0.05, 0.12],
  [56.29, 0.07, 0.111],
  [56.38, 0.65, 0.127],
  [56.66, 0.57, 0.064],
]

const { lerp, smoothstep } = THREE.MathUtils

function footAt(track: Track, t: number) {
  const index = track.findLastIndex((mark) => mark[1] <= t)
  const current = track[index]
  const next = track[index + 1]
  const [, , x, z, yaw] = current
  const point = new THREE.Vector3(x, 0.052, z)
  if (!next || t < next[0]) return { point, yaw, pitch: 0 }
  const [lift, land, toX, toZ, toYaw] = next
  const step = smoothstep(t, lift, land)
  const air = Math.sin(Math.PI * step)
  point.set(lerp(x, toX, step), point.y + 0.085 * air, lerp(z, toZ, step))
  return { point, yaw: lerp(yaw, toYaw, step), pitch: 0.23 * air * (1 - 2 * step) }
}

function loadAt(track: readonly Load[], t: number) {
  const index = Math.max(
    0,
    track.findLastIndex(([time]) => time <= t),
  )
  const [time, weight, drop] = track[index]
  const next = track[index + 1]
  if (!next) return { weight, drop }
  const phase = smoothstep(t, time, next[0])
  return { weight: lerp(weight, next[1], phase), drop: lerp(drop, next[2], phase) }
}

export function plantFightFeet(cast: CastModel, fighter: 'uvo' | 'franklin', t: number) {
  const { root } = cast.model
  const [left, right] = (fighter === 'uvo' ? uvoFeet : franklinFeet).map((track) =>
    footAt(track, t),
  )
  const { weight, drop } = loadAt(fighter === 'uvo' ? uvoLoad : franklinLoad, t)
  const strength = smoothstep(t, 53.4, 53.65)
  const support = right.point.clone().lerp(left.point, weight)
  root.position.x = lerp(root.position.x, support.x, 0.59 * strength)
  root.position.z = lerp(root.position.z, support.z, 0.59 * strength)
  root.position.y -= drop * strength
  // Blend into the first stance before either fighter lifts a foot.
  for (const [side, target] of [left, right].entries()) {
    if (strength < 1) {
      const current = cast.model.joints.feet[side].getWorldPosition(new THREE.Vector3())
      target.point.lerp(current, 1 - strength)
      target.yaw = lerp(root.rotation.y, target.yaw, strength)
    }
    placeKuroroFoot(cast, target, side)
  }
}
