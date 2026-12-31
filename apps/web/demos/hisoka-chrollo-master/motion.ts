import { MathUtils } from 'three'
import type { AnimatedHuman, HumanPose } from '@black-whale/scene-kit/tour/humanAnimation'
import type { Action, ActorCue } from '../../src/lib/scenery/arena/types'

export const smooth = (t: number) => MathUtils.smoothstep(t, 0, 1)
const arc = (t: number) => Math.sin(Math.PI * MathUtils.clamp(t, 0, 1))
const strike = (t: number) =>
  smooth((t - 0.19) / 0.2) * (1 - smooth((t - 0.43) / 0.57)) - 0.17 * arc(t / 0.3)

interface Move {
  action: Action
  t: number
  power: number
}

export function moveAt(cue: ActorCue, t: number): Move {
  const next = cue.beats?.filter((beat) => beat.at <= t).at(-1)
  const switchAt = cue.switchAt ?? 0.52
  if (next) {
    const end = cue.beats?.find((beat) => beat.at > next.at)?.at ?? 1
    return { action: next.action, t: (t - next.at) / (end - next.at), power: next.power ?? 1 }
  }
  if (cue.endAction && t >= switchAt) {
    return { action: cue.endAction, t: (t - switchAt) / (1 - switchAt), power: cue.power ?? 1 }
  }
  const start = cue.start ?? 0
  const end = Math.min(cue.beats?.[0]?.at ?? 1, cue.endAction ? switchAt : 1)
  return {
    action: t < start ? 'idle' : (cue.action ?? 'idle'),
    t: MathUtils.clamp((t - start) / Math.max(0.01, end - start), 0, 1),
    power: cue.power ?? 1,
  }
}

const basePose: Partial<Record<Action, HumanPose>> = {
  guard: 'guard',
  punch: 'guard',
  kick: 'guard',
  stagger: 'guard',
  step: 'walk',
  fall: 'idle',
  lie: 'idle',
  reach: 'guard',
  crouch: 'guard',
  toss: 'guard',
  swing: 'guard',
  pull: 'guard',
  jump: 'guard',
  hang: 'guard',
  show: 'idle',
  stamp: 'guard',
  read: 'idle',
  command: 'idle',
}

export function seedPose(move: Move): HumanPose {
  return basePose[move.action] ?? 'idle'
}

type Layer = (rig: AnimatedHuman, t: number, p: number) => void
const layers: Partial<Record<Action, Layer>> = {
  guard(rig, t, p) {
    const pulse = arc(t)
    rig.figure.rotation.y = 0.12 * pulse
    rig.figure.rotation.x = 0.09 * pulse * p
    rig.knees[0].rotation.x += 0.24 * pulse
    rig.arms[0].rotation.z += 0.18 * pulse
  },
  punch(rig, t, p) {
    const hit = strike(t) * p
    rig.figure.rotation.y = -0.47 * hit
    rig.figure.rotation.x = 0.2 * hit
    rig.arms[1].rotation.x -= 0.89 * hit
    rig.arms[1].rotation.z -= 0.28 * hit
    rig.joints!.elbows[1].rotation.x += 0.96 * hit
    rig.legs[0].rotation.x = -0.17 * hit
  },
  kick(rig, t, p) {
    const hit = strike(t) * p
    rig.figure.rotation.x = -0.19 * hit
    rig.figure.rotation.y = 0.35 * hit
    rig.legs[1].rotation.x = -1.58 * hit
    rig.knees[1].rotation.x = 0.48 * arc(t) * (1 - hit)
    rig.arms[0].rotation.x += 0.37 * hit
  },
  step(rig, t, p) {
    rig.figure.rotation.x += 0.14 * p
    rig.head.rotation.y += 0.12 * arc(t)
  },
  fall(rig, t, p) {
    const drop = smooth(t * t * 1.35) - 0.05 * arc((t - 0.86) / 0.14)
    rig.figure.rotation.z = 1.44 * drop * (p < 0 ? -1 : 1)
    rig.arms[0].rotation.z = -0.55 * drop
    rig.arms[1].rotation.x = -0.35 * drop
    rig.legs[1].rotation.x = 0.4 * drop
  },
  lie(rig) {
    rig.figure.rotation.z = 1.52
    rig.head.rotation.z = -0.15
    rig.arms[1].rotation.x = -0.27
  },
  reach(rig, t, p) {
    const hit = (0.3 + 0.7 * arc(t)) * p
    rig.arms[1].rotation.x -= 0.65 * hit
    rig.joints!.elbows[1].rotation.x += 0.85 * hit
    rig.figure.rotation.x = 0.16 * hit
    rig.head.rotation.x = 0.09 * hit
  },
  crouch(rig, t, p) {
    const bend = (0.42 + 0.52 * arc(t)) * p
    rig.figure.position.y -= 0.32 * bend
    rig.figure.rotation.x = 0.26 * bend
    rig.legs[0].rotation.x -= 0.53 * bend
    rig.legs[1].rotation.x -= 0.46 * bend
    rig.knees.forEach((joint) => {
      joint.rotation.x += 0.93 * bend
    })
  },
  toss(rig, t, p) {
    const impulse = strike(t) * p
    rig.figure.rotation.x = -0.16 * impulse
    rig.figure.rotation.y = -0.42 * impulse
    rig.arms[1].rotation.x -= 1.34 * impulse
    rig.joints!.elbows[1].rotation.x += 0.9 * impulse
  },
  swing(rig, t, p) {
    rig.figure.rotation.y = Math.sin(t * Math.PI * 1.25) * 0.74 * p
    rig.figure.rotation.x = 0.13 * arc(t)
    rig.arms[1].rotation.x -= 0.75 * arc(t)
    rig.arms[1].rotation.z += 0.76 * arc(t)
    rig.joints!.elbows[1].rotation.x += 0.82 * arc(t)
    rig.legs[0].rotation.z -= 0.21 * arc(t)
  },
  pull(rig, t, p) {
    const draw = arc(t) * p
    rig.figure.rotation.x = -0.23 * draw
    rig.arms[1].rotation.x -= 0.54 * (1 - draw)
    rig.joints!.elbows[1].rotation.x -= 0.43 * draw
  },
  jump(rig, t, p) {
    rig.legs[0].rotation.x = -0.7 * arc(t) * p
    rig.legs[1].rotation.x = 0.44 * arc(t)
    rig.knees[0].rotation.x = 0.82 * arc(t)
    rig.arms[1].rotation.x -= 0.96 * arc(t)
  },
  hang(rig, t, p) {
    rig.arms[1].rotation.x = -2.84 + 0.14 * arc(t)
    rig.arms[1].rotation.z = 0.12
    rig.joints!.elbows[1].rotation.x = -0.12
    rig.legs[0].rotation.x = -0.43 * arc(t) * p
    rig.knees[1].rotation.x = 0.36
    rig.figure.rotation.z = Math.sin(t * Math.PI * 2) * 0.13
  },
  stagger(rig, t, p) {
    const recoil = smooth(t / 0.18) * (1 - smooth((t - 0.2) / 0.8))
    rig.figure.rotation.x = -0.31 * recoil * p
    rig.figure.rotation.z = -0.25 * recoil * p
    rig.arms[0].rotation.z -= 0.68 * recoil
  },
  show(rig, t) {
    const lift = 0.64 + 0.36 * smooth(t)
    rig.arms[0].rotation.x = -1.32 * lift
    rig.arms[1].rotation.x = -1.41 * lift
    rig.joints!.elbows[0].rotation.x = -0.68
    rig.joints!.elbows[1].rotation.x = -0.56
  },
  stamp(rig, t) {
    const hit = strike(t)
    rig.arms[1].rotation.x -= 0.92 * hit
    rig.joints!.elbows[1].rotation.x += 0.94 * hit
    rig.figure.rotation.x = 0.14 * hit
  },
  read(rig, t) {
    rig.arms[1].rotation.x = -0.78
    rig.joints!.elbows[1].rotation.x = -1.12
    rig.head.rotation.x = 0.19 + 0.08 * arc(t)
  },
  command(rig, t) {
    rig.arms[1].rotation.x = -0.95 - 0.45 * arc(t)
    rig.joints!.elbows[1].rotation.x = -0.9
    rig.head.rotation.x = 0.05 * arc(t)
  },
}

export function poseMove(rig: AnimatedHuman, move: Move) {
  layers[move.action]?.(rig, move.t, move.power)
}

export function lift(move: Move) {
  if (move.action !== 'jump') return move.action === 'lie' ? 0.24 : 0
  const air = MathUtils.clamp((move.t - 0.13) / 0.74, 0, 1)
  return 3.2 * air * (1 - air) - 0.055 * (arc(move.t / 0.13) + arc((move.t - 0.87) / 0.13))
}
