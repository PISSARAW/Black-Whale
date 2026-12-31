import { MathUtils } from 'three'
import { GUM_CAST_FRAMES } from '@black-whale/clash/bungeeTypes'
import { FIGHT_FPS } from '@black-whale/clash/fightClock'
import { gumResuscitationJointAngles } from '@black-whale/clash/gumResuscitationPresentation'
import { GUM_RESUSCITATION_FRAMES } from '@black-whale/clash/gumResuscitationRules'
import type { Actor357, Pose357, Repair357 } from './types'
import timing from './powerTiming.json'

const FILM_FPS = 24
const wounded = new Set<Pose357>([
  'body',
  'pulse',
  'wake',
  'recover',
  'rise',
  'repairHand',
  'repairLeg',
  'riseToStand',
])
const smooth = (progress: number, range: number[]) =>
  MathUtils.smoothstep(progress, range[0], range[1])

export const firstBreath = timing.firstBreath

export function pumpAt(filmFrame: number) {
  const elapsed = filmFrame - timing.pumpStartsAtFrame
  const fightFrame = Math.floor((elapsed * FIGHT_FPS) / FILM_FPS)
  return fightFrame >= 0 && fightFrame < GUM_RESUSCITATION_FRAMES
    ? gumResuscitationJointAngles(fightFrame)
    : null
}

/** The aftermath uses one maintained rubber support for the four declared damaged parts. */
export function appearanceAt(cue: Actor357, progress: number) {
  if (cue.restored || !wounded.has(cue.pose)) return { sealed: 1, growth: 1, finish: 1 }
  if (cue.pose === 'repairHand')
    return {
      sealed: smooth(progress, timing.seal),
      growth: smooth(progress, timing.form),
      finish: 0,
    }
  if (cue.pose === 'repairLeg')
    return {
      sealed: 1,
      growth: 1,
      finish: smooth(progress, timing.texture),
    }
  return { sealed: 0, growth: 0, finish: 0 }
}

export function textureAt(cue: Actor357, progress: number) {
  if (cue.pose === 'repairLeg' && !cue.restored)
    return {
      foot: smooth(progress, timing.textureFoot),
      hand: smooth(progress, timing.textureHand),
      neck: smooth(progress, timing.textureNeck),
      face: smooth(progress, timing.textureFace),
    }
  const { finish } = appearanceAt(cue, progress)
  return { foot: finish, hand: finish, neck: finish, face: finish }
}

const injured = { sealed: 0, growth: 0, finish: 0 }
const complete = { sealed: 1, growth: 1, finish: 1 }

export function repairAt(stage: Repair357, t: number) {
  const closed = { ...injured, sealed: 1 }
  const form = {
    sealed: 1,
    growth: MathUtils.smoothstep(t, 0.2, 0.57),
    finish: MathUtils.smoothstep(t, 0.6, 0.89),
  }
  switch (stage) {
    case 'preBlast':
      return { face: complete, hand: injured, foot: injured }
    case 'seal': {
      const state = { ...injured, sealed: MathUtils.smoothstep(t, 0.2, 0.49) }
      return { face: state, hand: state, foot: state }
    }
    case 'face':
      return { face: form, hand: closed, foot: closed }
    case 'hand':
      return { face: complete, hand: form, foot: closed }
    case 'foot':
      return { face: complete, hand: complete, foot: form }
    default:
      return { face: injured, hand: injured, foot: injured }
  }
}

export function bungeeCastProgress(progress: number, shotFrames: number) {
  const untilContact =
    timing.bindCast + ((GUM_CAST_FRAMES / FIGHT_FPS) * FILM_FPS) / (shotFrames - 1)
  return MathUtils.clamp((progress - timing.bindCast) / (untilContact - timing.bindCast), 0, 1)
}
