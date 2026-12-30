import { MathUtils } from 'three'
import type { P } from './model'
import type { Gesture } from '../dialogue'

export type Cue = Gesture | 'listen' | 'serve' | 'rest'
export type Motion = { cue: Cue; age: number; time: number; voice: number; look: number }
type Pose = { point: P; angles: P; weight: number; curl?: number; spread?: number }
const smooth = (time: number, a: number, b: number) => MathUtils.smoothstep(time, a, b)
function beat(t: number, a: number, b: number) {
  return smooth(t, 0, a) * (1 - smooth(t, b, b + a))
}
const still: Pose = { point: [0, 0, 0], angles: [0, 0, 0], weight: 0 }
export function service(t: number) {
  const settle = smooth(t, 0.1, 0.76)
  const advance = smooth(t, 2.25, 2.93)
  const glide = 1 - (1 - MathUtils.clamp((t - 2.79) / 0.62, 0, 1)) ** 2
  const x = -0.222 + 0.16 * settle - 0.047 * advance
  const z = 0.147 + 0.186 * settle + 0.166 * advance + 0.226 * glide
  const stirring = beat(t - 0.52, 0.46, 1.31)
  const angle = (t - 0.92) * 12
  const dx = 0.018 * Math.cos(angle) * stirring,
    dz = 0.018 * Math.sin(angle) * stirring
  const left: Pose = {
    point: [x - 0.071, 1.134, Math.min(0.41, z - 0.081)],
    angles: [0, 0.08, 1.56],
    weight: beat(t, 0.31, 2.8),
    curl: 0.88,
  }
  const right: Pose = {
    point: [x + dx + 0.096, 1.277 + 0.045 * (1 - stirring), 0.301 + dz],
    angles: [0.16, -1.34, -1.53],
    weight: stirring,
    curl: 1,
  }
  return { x, z, dx, dz, stirring, left, right, attention: beat(t, 0.55, 2.7) }
}
function greeting(age: number): Pose {
  const sway = Math.sin(9 * age) * 0.2
  return {
    point: [-0.355 + sway * 0.11, 1.42, 0.235],
    angles: [-1.32, -0.24, 2.96 + sway],
    weight: beat(age, 0.46, 1.38),
    spread: 0.84,
  }
}
function present(age: number): Pose {
  return {
    point: [0.29, 1.218, 0.345],
    angles: [-0.37, -0.76, -2.81],
    weight: beat(age, 0.45, 1.13),
    curl: 0.26,
    spread: 0.36,
  }
}
function nod(age: number): Pose {
  return {
    point: [-0.137, 1.235, 0.295],
    angles: [-0.65, 0.71, 2.38],
    weight: beat(age, 0.42, 1.06),
    curl: 0.65,
  }
}
function idle(time: number) {
  const age = time % 23
  const wipe = beat(age - 5, 0.58, 3.8)
  const adjust = beat(age - 15, 0.52, 1.04)
  const lift = beat(age - 15.58, 0.19, 0.43)
  const point: P = [0.213 + Math.sin(age * 5.45) * 0.13, 1.096, 0.317 + 0.05 * Math.cos(age * 5.45)]
  const polish: Pose = { point, angles: [0, -0.12, 0], weight: wipe }
  const glasses: Pose = {
    point: [0.2 - 0.01 * lift, 1.566 + 0.017 * lift, 0.225 - 0.016 * lift],
    angles: [-0.7, -2.13, -1.21],
    weight: adjust,
    curl: 0.39,
  }
  return { right: adjust ? glasses : polish, wipe, point, lift }
}
function activity(cue: Cue, age: number) {
  if (cue === 'polish') return idle(5 + age)
  if (cue === 'adjust') return idle(15 + age)
  return idle(cue === 'rest' ? age : 0)
}
export function movement(m: Motion) {
  const { age, time, cue } = m
  const rest = activity(cue, age)
  const order = service(cue === 'serve' ? age : 5)
  const wave = cue === 'welcome' ? greeting(age) : cue === 'toast' ? nod(age) : still
  const gesture = cue === 'reply' ? present(age) : rest.right
  const listening = cue === 'listen' ? smooth(age, 0, 0.6) : 0
  const lean = wave.weight * 0.09 + order.attention * 0.155 + rest.wipe * 0.068 + listening * 0.14
  const bow = wave.weight * 0.62 + order.attention * 1.24 + rest.wipe * 0.72 + gesture.weight * 0.2
  const look =
    m.look * (1 - 0.88 * Math.max(order.attention, rest.wipe, rest.lift)) +
    Math.sin(time * 0.67) * 0.045 +
    rest.wipe * 0.21 -
    order.attention * 0.11
  return {
    rest,
    order,
    lean,
    bow,
    look,
    left: cue === 'serve' ? order.left : wave,
    right: cue === 'serve' ? order.right : gesture,
  }
}
