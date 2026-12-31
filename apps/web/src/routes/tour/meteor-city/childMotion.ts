import { strides } from './footfalls'
import { MathUtils } from 'three'
import { humanJointSlots, type AnimatedHuman } from '@black-whale/scene-kit/tour/humanAnimation'
import { WALK_STRIDE_SECONDS } from '@black-whale/scene-kit/tour/humanWalk'
import type { CastModel } from '$lib/scenery/meteor-city/cast/castModel'
import type { createPedestrian } from './pedestrian'

export type Motion = ReturnType<typeof createPedestrian>['motion']
export type Action = 'idle' | 'walk' | 'run' | 'jump' | 'climb'
const { smoothstep, clamp } = MathUtils
export function actionFor(motion: Motion, distance: number, fast: boolean): Action {
  if (motion.grip) return 'climb'
  if (motion.airborne) return 'jump'
  if (distance < 0.0001) return 'idle'
  return fast ? 'run' : 'walk'
}

function sprint(rig: AnimatedHuman, cycle: number) {
  const swing = Math.sin(cycle * Math.PI * 2)
  const { elbows, feet } = humanJointSlots(rig)
  rig.torso.rotation.x += 0.24
  rig.torso.rotation.y -= 0.12 * swing
  rig.head.rotation.x -= 0.15
  rig.figure.position.y += 0.038 * Math.sin(cycle * Math.PI * 2) ** 2
  for (const side of [0, 1]) {
    const beat = side === 0 ? swing : -swing
    const lift = Math.max(0, -beat)
    rig.arms[side].rotation.x = 0.36 - 0.79 * beat
    elbows[side].rotation.x = -1.24 + beat * 0.18
    rig.legs[side].rotation.x += 0.31 * beat - 0.33 * lift
    rig.knees[side].rotation.x += 0.78 * lift
    feet[side].rotation.x += 0.12 * lift
  }
}

function leap(rig: AnimatedHuman, velocity: number) {
  const fall = smoothstep(-velocity, -2, 4)
  rig.torso.rotation.x += 0.17
  rig.head.rotation.x -= 0.13
  const { elbows, feet } = humanJointSlots(rig)
  for (const side of [0, 1]) {
    const lead = side === 0
    rig.arms[side].rotation.set(
      lead ? 0.57 - fall : -1.45 + fall,
      0,
      (lead ? -1 : 1) * (0.29 + 0.65 * fall),
    )
    elbows[side].rotation.x = -0.68 + 0.4 * fall
    rig.legs[side].rotation.x = lead ? -1.07 + 0.74 * fall : 0.18 - 0.4 * fall
    rig.knees[side].rotation.x = (lead ? 1.32 : 1.04) - 0.65 * fall
    feet[side].rotation.x = 0.24 * (1 - fall)
  }
}

function climb(rig: AnimatedHuman, progress: number) {
  const { elbows, feet } = humanJointSlots(rig)
  const push = smoothstep(progress, 0.28, 0.8)
  const plant = Math.sin(Math.PI * progress)
  rig.torso.rotation.x += 0.45 * plant
  rig.head.rotation.x -= 0.23
  rig.figure.position.y -= 0.1 * plant
  for (const side of [0, 1]) {
    const t = clamp(progress + side * 0.06, 0, 1)
    const release = smoothstep(t, 0.72, 1)
    const knee = Math.sin(Math.PI * t) * (side === 0 ? 1.45 : 0.85)
    rig.arms[side].rotation.set(
      (-2.64 + 2.55 * push) * (1 - release),
      0,
      (side === 0 ? -1 : 1) * 0.17,
    )
    elbows[side].rotation.x = -0.28 - 1.11 * Math.sin(Math.PI * push)
    rig.legs[side].rotation.x = -knee
    rig.knees[side].rotation.x = 1.2 * knee
    feet[side].rotation.x = -0.18 * knee
  }
}

export function animateChild(
  cast: CastModel,
  state: { action: Action; cycle: number; time: number },
  motion: Motion,
) {
  const { action, cycle, time } = state
  strides.set(cast.model.root, { action, cycle, ground: motion.ground })
  const gait = action === 'walk' || action === 'run'
  cast.model.animate(time, gait ? 'walk' : 'idle', {
    transitionKey: action,
    transitionSeconds: 0.105,
    strideClock: cycle * WALK_STRIDE_SECONDS,
    motion(rig) {
      if (action === 'run') sprint(rig, cycle)
      if (action === 'jump') leap(rig, motion.velocity)
      if (motion.grip) climb(rig, motion.grip.elapsed / motion.grip.duration)
    },
  })
}
