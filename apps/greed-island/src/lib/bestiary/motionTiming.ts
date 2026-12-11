import type { CreatureAction, CreatureCue, CreatureMotion } from './creatures'

export type BeatKind = 'impact' | 'step' | 'wing' | 'bubble' | 'armor' | 'surge' | 'pulse'
type ReactionBeat = { phase: number; kind: BeatKind }

const beats = (kind: BeatKind, ...phases: number[]): ReactionBeat[] =>
  phases.map((phase) => ({ kind, phase }))

export const bubbleBurst = (indexWithinColor: number) => 0.39 + indexWithinColor * 0.09

const motionBeats: Partial<Record<CreatureMotion, ReactionBeat[]>> = {
  lunge: beats('impact', 0.49),
  hide: beats('step', 0.32, 0.58),
  hop: beats('impact', 0.3, 0.55, 0.78),
  bubbles: beats('pulse', 0.21, 0.32, 0.43),
  decoy: beats('armor', 0.23, 0.53, 0.73),
  flap: beats('wing', 0.21, 0.38, 0.55, 0.72),
  swim: beats('pulse', 0.26, 0.54, 0.78),
  swarm: beats('wing', 0.2, 0.42, 0.61, 0.8),
  pack: beats('step', 0.21, 0.39, 0.56, 0.73),
  heal: beats('pulse', 0.51),
  faint: beats('impact', 0.61),
  stun: beats('impact', 0.38),
  sing: beats('pulse', 0.27, 0.51, 0.72),
}

const actionBeats: Partial<Record<CreatureAction, ReactionBeat[]>> = {
  'swing-club': beats('impact', 0.49),
  'eye-hit': beats('impact', 0.38),
  'press-mole': beats('impact', 0.49, 0.69),
  ricochet: motionBeats.hop,
  'catch-ricochet': beats('impact', 0.3, 0.55),
  'aura-thread': beats('armor', 0.23, 0.54),
  'decoy-collapse': beats('armor', 0.46, 0.69),
  'elastic-impact': beats('impact', 0.45),
  'chief-falls': beats('impact', 0.55),
  'drop-from-tree': beats('impact', 0.6),
  'deliver-letter': [...beats('wing', 0.21, 0.38), ...beats('pulse', 0.61)],
  'healing-breath': beats('pulse', 0.44, 0.62),
  exorcise: beats('surge', 0.42, 0.66),
  'teleport-self': beats('surge', 0.43),
  'teleport-target': beats('surge', 0.43),
  'dodgeball-throw': beats('surge', 0.49),
  'fuse-devils': beats('surge', 0.58),
  massage: beats('pulse', 0.28, 0.46, 0.64),
}

export function reactionBeats(
  motion: CreatureMotion,
  action?: CreatureAction,
  pops?: CreatureCue['pops'],
): ReactionBeat[] {
  if (motion === 'bubbles' && pops) {
    return beats('bubble', ...[0, 1, 2].map(bubbleBurst))
  }
  return (action && actionBeats[action]) || motionBeats[motion] || []
}

export function smooth(from: number, to: number, value: number) {
  const t = Math.max(0, Math.min(1, (value - from) / (to - from)))
  return t * t * (3 - 2 * t)
}

export function pulse(phase: number, [rise, peak, release]: readonly [number, number, number]) {
  return smooth(rise, peak, phase) * (1 - smooth(peak, release, phase))
}
