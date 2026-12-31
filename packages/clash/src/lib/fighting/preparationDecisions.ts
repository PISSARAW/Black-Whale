import { availableBashoPoem, bashoWriting } from './bashoPoem'
import { canHear, MELODY_LISTEN_FRAMES, MELODY_MUSIC_RANGE, melodyCanPerform } from './melodyRules'
import { luiniAction, luiniAnchor, luiniDestination } from './luiniSpatial'
import { luiniNenAvailable } from './luiniPassage'
import { preparationCheck } from './preparationRequirements'
import { COHORT_WILL_FRAMES } from './preparationTuning'
import { readyCohort } from './preparationWorld'
import type { ArcadeFighter, FighterId, FightState, MoveSlot, FightInput } from './types'

type Plan = (s: FightState, gap: number) => readonly MoveSlot[]
type Focus = (s: FightState, gap: number) => Partial<FightInput> | undefined
type Step = (f: ArcadeFighter, gap: number) => -1 | 0 | 1 | undefined

// A completed listening interval concerns the real body. No input prediction.
function pulse(f: ArcadeFighter) {
  const reading = f.melodyHearing
  if (!reading || !canHear(f) || reading.frames < MELODY_LISTEN_FRAMES) return
  return reading
}
function listen(s: FightState, gap: number): readonly MoveSlot[] {
  const f = s.opponent
  const read = pulse(f)
  if (!read || f.melodyPerformance) return []
  if (read.threat === 'recovery' && gap <= 8) return ['standingLight', 'backHeavy']
  if (read.pulse === 'agitated' && gap < 10) return ['backHeavy', 'lowLight']
  return musicPlan(s, gap)
}
export function musicPlan(s: FightState, gap: number): readonly MoveSlot[] {
  if (gap <= 10 || gap > MELODY_MUSIC_RANGE || s.player.coveringEars) return []
  return melodyCanPerform(s.opponent) ? ['neutralSpecial'] : []
}
function poem(s: FightState, gap: number): readonly MoveSlot[] {
  if (bashoWriting(s.opponent)) return []
  if (availableBashoPoem(s, 'opponent', 'ignite-punched-target'))
    return gap <= 6 ? ['standingHeavy', 'standingLight'] : ['forwardLight', 'backHeavy']
  if (gap <= 8) return ['backHeavy', 'lowLight']
  return []
}
export function passagePlan(s: FightState, gap: number): readonly MoveSlot[] {
  const f = s.opponent
  if (
    !Number.isFinite(gap) ||
    !luiniNenAvailable(f) ||
    !preparationCheck(s, 'opponent', 'luini:neutralSpecial').ready
  )
    return []
  return choosePassage(s, gap)
}
function choosePassage(s: FightState, gap: number): readonly MoveSlot[] {
  const f = s.opponent
  const action = luiniAction(s, 'opponent')
  if (action === 'anchor') return gap > 8 ? ['neutralSpecial'] : []
  // Compare the exit against the perceived distance. Never infer a hidden position.
  const exit = action === 'depart' ? luiniDestination(s, 'opponent') : luiniAnchor(s, 'opponent')
  if (!exit) return []
  const newGap = Math.abs(exit.x - (f.x + gap * f.facing))
  if (action === 'depart') return gap > 12 && newGap + 4 < gap ? ['neutralSpecial'] : []
  return gap < 8 && newGap > gap + 4 ? ['neutralSpecial'] : []
}
function gathering(f: ArcadeFighter) {
  const frames = f.hatsuEffects.cohortWillFrames
  return frames > 0 && frames < COHORT_WILL_FRAMES
}
export function collectivePlan(s: FightState): readonly MoveSlot[] {
  if (s.opponent.hatsuEffects.cohortWillFrames < COHORT_WILL_FRAMES) return []
  return readyCohort(s, 'opponent').length ? ['neutralSpecial'] : []
}
function holdLine(s: FightState, gap: number): readonly MoveSlot[] {
  const ready = collectivePlan(s)
  if (ready.length) return ready
  if (gap <= 7)
    return gathering(s.opponent)
      ? ['backHeavy', 'standingLight']
      : ['forwardLight', 'standingHeavy']
  return []
}
export const PREPARATION_PLANS: Partial<Record<FighterId, Plan>> = {
  melody: listen,
  basho: poem,
  luini: passagePlan,
  halkenburg: holdLine,
  kurapika: (s, gap) => {
    if (s.player.chainJail || s.opponent.kurapika?.held || s.opponent.kurapika?.emperorTime)
      return []
    return gap <= 7 && s.opponent.ryuWindow > 0 ? ['standingHeavy', 'standingLight'] : []
  },
}
export const PREPARATION_STEPS: Partial<Record<FighterId, Step>> = {
  melody: (f, gap) => (pulse(f)?.pulse === 'agitated' && gap < 9 ? -1 : undefined),
  basho: (f, gap) =>
    f.bashoPoem?.ready && f.bashoPoem.effect === 'ignite-punched-target' && gap > 6 ? 1 : undefined,
  luini: (f, gap) => (!f.luiniPassage && f.ryuWindow > 0 && gap < 8 ? -1 : undefined),
  halkenburg: (f, gap) => (gathering(f) && gap < 12 && f.x > 14 && f.x < 86 ? -1 : undefined),
  kurapika: (f, gap) => (f.ryuWindow > 0 && gap > 8 && gap < 14 ? 0 : undefined),
}
export const PREPARATION_SWAY: Partial<Record<FighterId, (f: ArcadeFighter) => boolean>> = {
  melody: (f) => pulse(f)?.pulse === 'agitated',
  basho: (f) => !bashoWriting(f) && !f.bashoPoem?.ready,
  luini: (f) => !f.luiniPassage,
  halkenburg: (f) => gathering(f),
  kurapika: (f) => !f.ryuWindow,
}
export const PREPARATION_NEN: Partial<Record<FighterId, Focus>> = {
  melody: ({ opponent: f }) =>
    pulse(f)?.pulse === 'agitated' && f.blocking ? { aura: true, guard: true } : undefined,
  basho: (s, gap) =>
    gap <= 10 && availableBashoPoem(s, 'opponent', 'ignite-punched-target')
      ? { aura: true, focusHands: true }
      : undefined,
  luini: (s, gap) =>
    gap < 8 && luiniAnchor(s, 'opponent') && s.opponent.blocking
      ? { guard: true, aura: true }
      : undefined,
  halkenburg: ({ opponent: f }) =>
    gathering(f) && f.blocking ? { aura: true, guard: true } : undefined,
  kurapika: ({ opponent: f }, gap) =>
    f.ryuWindow > 0 && gap > 8 && !f.kurapika?.emperorTime ? { gyo: true } : undefined,
}
