import * as THREE from 'three'
import { settleOn } from '../../succession-opening/onirique/contact'
import type { CastModel } from '../../../src/lib/scenery/meteor-city/cast/castModel'
import { placeKuroroFoot } from './kuroroFootPlacement'
import { followPakuDress } from './openingInvitationDress'

const { clamp, lerp, smoothstep } = THREE.MathUtils
type Key = readonly [time: number, x: number, z: number, dx: number, dz: number]
type Motion = {
  keys: readonly Key[]
  contacts: readonly number[]
  rush: readonly [number, number, number, number]
  heading: readonly [number, number]
}

export function accent(
  t: number,
  [start, peak, release, end]: readonly [number, number, number, number],
) {
  return smoothstep(t, start, peak) * (1 - smoothstep(t, release, end))
}

export const hallway: Motion = {
  keys: [
    [1.71, 1.065, -0.9, 0, 0],
    [2.12, 0.96, -0.78, -0.48, 0.42],
    [2.82, 0.25, -0.41, -1.08, 0.51],
    [3.45, -0.53, -0.05, -1.03, 0.59],
    [3.96, -0.98, 0.33, -0.47, 0.46],
    [4.3, -1.11, 0.47, -0.34, 0.48],
    [4.73, -1.45, 0.98, -0.96, 1.48],
    [5.2, -1.85, 1.94, -0.4, 1.93],
    [5.84, -1.96, 3.26, 0, 1.95],
    [6.24, -1.96, 4.03, 0, 1.65],
  ],
  contacts: [
    1.83, 2.18, 2.54, 2.89, 3.24, 3.6, 3.94, 4.35, 4.71, 5.03, 5.35, 5.67, 5.98, 6.28, 6.59,
  ],
  rush: [4.54, 5.38, 6.04, 6.27],
  heading: [0.83, 0],
}

export const streetRun: Motion = {
  keys: [
    [5.56, -1.55, 5.13, 0.38, -1.85],
    [6.55, -1.16, 3.24, 0.43, -1.95],
    [7.66, -0.62, 1.12, 0.51, -1.78],
    [8.36, -0.28, 0.04, 0.37, -1.27],
    [9.13, -0.06, -0.72, 0.16, -0.68],
    [9.8, 0.035, -1.14, 0.06, -0.26],
    [10.17, 0.05, -1.2, 0, 0],
  ],
  contacts: [
    5.5, 5.79, 6.08, 6.37, 6.67, 6.97, 7.27, 7.58, 7.89, 8.23, 8.59, 8.96, 9.34, 9.74, 10.1,
  ],
  rush: [5.39, 5.55, 7.55, 8.54],
  heading: [2.94, 2.54],
}

function at(route: Motion, t: number) {
  const keys = route.keys
  const index = keys.findIndex(([time]) => time > t)
  const end = keys.at(-1)!
  if (index < 0) return new THREE.Vector3(end[1], 0, end[2])
  const [stamp, x, z, dx, dz] = keys[Math.max(0, index - 1)]
  if (index === 0) return new THREE.Vector3(x, 0, z)
  const [limit, xx, zz, dxx, dzz] = keys[index]
  const u = (t - stamp) / (limit - stamp)
  const ease = u * u * (3 - 2 * u)
  const bend = (limit - stamp) * u * (1 - u)
  return new THREE.Vector3(
    lerp(x, xx, ease) + bend * (dx * (1 - u) - dxx * u),
    0,
    lerp(z, zz, ease) + bend * (dz * (1 - u) - dzz * u),
  )
}

function yawAt(route: Motion, t: number) {
  const start = route.keys[0][0]
  const end = route.keys.at(-1)![0]
  const delta = at(route, t + 0.05).sub(at(route, t - 0.05))
  const path = delta.lengthSq() > 0.0000001 ? Math.atan2(delta.x, delta.z) : route.heading[1]
  const from = smoothstep(t, start, start + 0.55)
  const arrive = smoothstep(t, end - 0.38, end + 0.02)
  const diff = (fromYaw: number, toYaw: number) =>
    Math.atan2(Math.sin(toYaw - fromYaw), Math.cos(toYaw - fromYaw))
  const turn = route.heading[0] + diff(route.heading[0], path) * from
  const answer = route === hallway ? accent(t, [3.49, 4.01, 4.24, 4.89]) : 0
  return turn + diff(turn, route.heading[1]) * arrive + 0.93 * answer
}

function footSite(route: Motion, key: number, side: number) {
  const end = route.keys.at(-1)![0]
  const timing = Math.min(end, Math.max(route.keys[0][0], key + 0.147))
  const stop = smoothstep(key, end - 0.57, end - 0.03)
  const yaw = yawAt(route, timing) * (1 - stop) + route.heading[1] * stop
  const point = at(route, timing).lerp(at(route, end), stop)
  point.add(
    new THREE.Vector3(side ? 0.091 : -0.091, 0.048, 0.014).applyAxisAngle(
      THREE.Object3D.DEFAULT_UP,
      yaw,
    ),
  )
  return { point, yaw, pitch: 0 }
}

function trackFoot(route: Motion, t: number, side: number) {
  const start = route.keys[0][0]
  const steps = route.contacts.filter((_stamp, index) => index % 2 === side)
  const index = steps.findLastIndex((stamp) => stamp <= t)
  const previous = steps[index]
  const next = steps[index + 1]
  const base = footSite(route, previous ?? start - 0.5, side)
  if (next === undefined) return base
  const run = accent((previous ?? start) + 0.11, route.rush)
  const support =
    previous === undefined
      ? start + (side ? 0.21 : 0.035)
      : previous + (next - previous) * lerp(0.62, 0.455, run)
  if (t <= support) {
    if (previous !== undefined) {
      base.pitch = 0.3 * smoothstep(t, support - 0.082, support)
      base.point.y += base.pitch * 0.079
    }
    return base
  }
  const u = clamp((t - support) / (next - support), 0, 1)
  const travel = smoothstep(u, 0.09, 0.96)
  const destination = footSite(route, next, side)
  base.point.lerp(destination.point, travel)
  const lift = Math.sin(Math.PI * u) ** 1.4
  base.point.y += lerp(0.047, 0.076, run) * lift + 0.024 * (1 - smoothstep(u, 0, 0.34))
  base.yaw +=
    Math.atan2(Math.sin(destination.yaw - base.yaw), Math.cos(destination.yaw - base.yaw)) * travel
  base.pitch =
    lerp(0.3, 0, smoothstep(u, 0.08, 0.73)) - 0.08 * Math.sin(Math.PI * smoothstep(u, 0.6, 0.98))
  return base
}

export function pacePaku(
  cast: CastModel,
  t: number,
  options: { route: Motion; glance: number; relaxedWalk?: boolean },
) {
  const { model } = cast
  const { route, glance } = options
  const pace = at(route, t + 0.045).distanceTo(at(route, t - 0.045)) / 0.09
  const moving = smoothstep(pace, 0.04, 1.12)
  const run = accent(t, route.rush)
  const count = route.contacts.findLastIndex((stamp) => stamp <= t)
  const first = route.contacts[Math.max(0, count)]
  const last = route.contacts[Math.max(0, count) + 1] ?? first + 0.33
  const u = clamp((t - first) / (last - first), 0, 1)
  const swing = Math.cos((count + u) * Math.PI)
  const absorb = Math.sin(Math.PI * smoothstep(u, 0, 0.53)) * run
  const lift = Math.sin(Math.PI * smoothstep(u, 0.81, 1.0)) * run * 0.047
  const stop = route === streetRun ? accent(t, [8.24, 8.63, 9.11, 9.83]) : 0
  model.root.position.copy(at(route, t))
  model.root.rotation.y = yawAt(route, t)
  model.animate(180 + t, 'idle', {
    motion(rig) {
      rig.figure.rotation.x += 0.048 * moving + 0.196 * run - 0.082 * stop
      rig.figure.rotation.z += 0.035 * swing * moving
      rig.torso.rotation.y += 0.14 * swing * moving + 0.38 * glance
      rig.head.rotation.y += 0.43 * glance
      rig.head.rotation.x += -0.12 * run + 0.05 * glance
      rig.arms[0].rotation.set(swing * (0.32 * moving + 0.24 * run) - 0.16, 0.08, -0.11)
      rig.arms[1].rotation.set(-swing * (0.34 * moving + 0.26 * run) - 0.16, -0.09, 0.12)
      model.joints.elbows[0].rotation.x = -0.3 - 0.59 * run - 0.12 * swing * moving
      model.joints.elbows[1].rotation.x = -0.35 - 0.59 * run + 0.12 * swing * moving
    },
  })
  settleOn(model.root, model.joints.feet)
  const crouch = options.relaxedWalk ? 0.031 : 0.061
  const overStep = options.relaxedWalk ? 0.018 * Math.sin(Math.PI * u) ** 2 * moving : 0
  model.root.position.y += lift + overStep - crouch * moving - 0.022 * absorb - 0.027 * stop
  for (const side of [0, 1]) placeKuroroFoot(cast, trackFoot(route, t, side), side)
  if (cast.identity === 'pakunoda') followPakuDress(cast)
}
