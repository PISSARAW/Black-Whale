import { substantialInjury, packPainAtDistance } from './feitanAi'
import { styleReactionFrames } from './styleMobility'
import {
  machiBindReady,
  machiThreadForOwner,
  machiSourceActive,
  MACHI_BIND_RANGE,
} from './machiThread'
import { feitanMoveAvailable } from './feitanPain'
import type { ArcadeFighter, FighterId, FightState, MoveSlot, FightInput } from './types'

type Plan = (s: FightState, gap: number) => readonly MoveSlot[]
type Focus = (s: FightState, gap: number) => Partial<FightInput> | undefined
type Step = (f: ArcadeFighter, gap: number) => -1 | 0 | 1 | undefined

// Count from contact, including hit stop and recovery of the opening strike.
const APPRAISAL_FRAMES = 26

// These clocks advance on observations already made by the body. The forecast
// controller alone determines when a different future can be perceived.
function noticed(f: ArcadeFighter) {
  return (f.pressureRead?.seen ?? 0) >= styleReactionFrames(f)
}
function afterBlock(f: ArcadeFighter) {
  const history = f.observedHabits
  const last = history?.exchanges?.at(-1)
  if (!history || !last?.blocked) return
  const age = history.lastFrame - last.at
  return age >= 0 && age < 46 ? age : undefined
}
export function appraising(f: ArcadeFighter, gap: number) {
  if (f.id !== 'tserriednich' || gap > 13 || noticed(f)) return false
  const elapsed = afterBlock(f)
  return elapsed !== undefined && elapsed < APPRAISAL_FRAMES
}
function appraisal(f: ArcadeFighter, gap: number) {
  const elapsed = afterBlock(f)
  if (elapsed === undefined || noticed(f) || gap > 13) return
  if (elapsed < APPRAISAL_FRAMES) return gap < 6 ? -1 : 0
  return gap > 6 ? 1 : 0
}
function challenge(s: FightState, gap: number): readonly MoveSlot[] {
  const f = s.opponent
  if (noticed(f)) return ['backHeavy', 'standingLight']
  const elapsed = afterBlock(f)
  if (elapsed === undefined || elapsed < APPRAISAL_FRAMES || gap > 13) return []
  return ['lowLight', 'forwardHeavy']
}

function reprisal(s: FightState, gap: number): readonly MoveSlot[] {
  const f = s.opponent
  if (feitanMoveAvailable(f, 'feitan:finisher')) return ['finisher']
  if (packPainAtDistance(f, gap)) return ['neutralSpecial']
  if (f.umbrellaFeintFrames) return []
  return f.ryuWindow > 0 ? ['lowLight', 'forwardLight'] : []
}
function stitch(s: FightState, gap: number): readonly MoveSlot[] {
  if (!machiSourceActive(s.opponent)) return []
  if (machiBindReady(s, 'opponent'))
    return gap <= 6 ? ['throw', 'lowHeavy', 'finisher'] : ['finisher', 'lowHeavy']
  const t = machiThreadForOwner(s, 'opponent')
  if (t?.kind === 'mark' && t.attached !== false && gap <= MACHI_BIND_RANGE)
    return ['downSpecial', 'backHeavy']
  return gap <= 6 ? ['backHeavy', 'lowLight'] : []
}
const loaded = (f: ArcadeFighter) => f.hatsuEffects.cyclotronTurns > 0
export const TEMPO_PLANS: Partial<Record<FighterId, Plan>> = {
  tserriednich: challenge,
  feitan: reprisal,
  theta: ({ opponent: f }, gap) =>
    noticed(f) && gap <= 10 ? ['forwardLight', 'standingHeavy'] : [],
  phinks: ({ opponent: f }, gap) =>
    !loaded(f) && afterBlock(f) !== undefined && gap < 7 ? ['throw', 'lowHeavy'] : [],
  machi: stitch,
}
export const TEMPO_STEPS: Partial<Record<FighterId, Step>> = {
  tserriednich: appraisal,
  feitan: (f, gap) =>
    substantialInjury(f) && gap < 12 && feitanMoveAvailable(f, 'feitan:neutralSpecial')
      ? -1
      : undefined,
  theta: (f, gap) => (noticed(f) && gap > 6 && gap <= 12 ? 1 : undefined),
  phinks: (f, gap) => (loaded(f) && !f.cyclotronWindup && gap > 7 ? 1 : undefined),
  machi: (f, gap) => (f.ryuWindow > 0 ? (gap < 5 ? -1 : gap > 9 ? 1 : 0) : undefined),
}
export const TEMPO_SWAY: Partial<Record<FighterId, (f: ArcadeFighter) => boolean>> = {
  tserriednich: (f) => afterBlock(f) !== undefined,
  feitan: (f) => !f.hatsuEffects.painPacker?.armour,
  theta: (f) => !noticed(f),
  phinks: (f) => !loaded(f) && !f.cyclotronWindup,
  machi: (f) => !f.ryuWindow,
}
export const TEMPO_NEN: Partial<Record<FighterId, Focus>> = {
  tserriednich: ({ opponent: f }, gap) =>
    f.nen.mode !== 'zetsu' && appraising(f, gap) ? { gyo: true } : undefined,
  feitan: ({ opponent: f }) =>
    substantialInjury(f) && f.blocking ? { aura: true, guard: true } : undefined,
  theta: ({ opponent: f }, gap) =>
    noticed(f) && gap <= 12 && f.blocking ? { aura: true, guard: true } : undefined,
  phinks: ({ opponent: f }, gap) =>
    loaded(f) && !f.cyclotronWindup && gap > 8 && gap < 16 ? { aura: true } : undefined,
  machi: (s) => (machiBindReady(s, 'opponent') ? { gyo: true } : undefined),
}
