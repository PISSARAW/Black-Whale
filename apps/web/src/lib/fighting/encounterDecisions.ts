import { appraising } from './tempoDecisions'
import { MISSION_STEPS, missionChoices, missionNen } from './missionDecisions'
import { seesCombatBody } from './fightCounterplay'
import { PREDATOR_RANGE_SPREAD } from './predatorSheet'
import { LYNCH_QUESTION_RANGE } from './lynchTypes'
import type { ArcadeFighter, FighterId, FightState, MoveSlot } from './types'

type Choice = (fighter: ArcadeFighter, gap: number) => readonly MoveSlot[]
type Step = -1 | 0 | 1
type Spacing = (fighter: ArcadeFighter, gap: number) => Step | undefined

// Seek the missing spacing sample. This reads only the observer's own sheet.
// At the edge of the stage, close the gap rather than walking into the wall.
function investigate(fighter: ArcadeFighter, gap: number): Step | undefined {
  const watch = fighter.predator
  if (!watch?.watching || watch.hunt || watch.sealFrames) return
  const samples = watch.analysis?.sheet.spacing
  if (!samples) return gap > 11 ? 1 : gap < 7 ? -1 : 0
  if (samples.max - samples.min >= PREDATOR_RANGE_SPREAD) return
  return sampleStep(fighter, gap, samples.max)
}

function sampleStep(fighter: ArcadeFighter, gap: number, farthest: number): Step | undefined {
  const corner = fighter.facing === 1 ? fighter.x <= 8 : fighter.x >= 92
  if (corner || farthest >= 13) return gap > 5 ? 1 : undefined
  return -1
}

const SPACING: Partial<Record<FighterId, Spacing>> = {
  ...MISSION_STEPS,
  rihan: investigate,
  camilla: (f, gap) => (f.nen.mode === 'zetsu' && !f.auraExhausted ? (gap > 6 ? 1 : 0) : undefined),
  lynch: (f, gap) => (f.lynchQuestion ? (gap > 6 ? 1 : 0) : undefined),
  bill: (f, gap) => (f.ryuWindow > 0 && gap <= 9 ? 0 : undefined),
}

export function encounterStep(fighter: ArcadeFighter, target: ArcadeFighter, gap: number) {
  if (fighter.y > 0 || fighter.nenTactics?.goal === 'recover' || !seesCombatBody(fighter)) return
  if (watchingCompliance(fighter, target)) return gap > 8 ? 1 : 0
  return SPACING[fighter.id]?.(fighter, gap)
}

function watchingCompliance(f: ArcadeFighter, target: ArcadeFighter) {
  if (f.id !== 'mizaistom' || target.crossGame?.owner !== 'opponent') return false
  if (target.crossGame.phase !== 'warning') return false
  return !target.attack || target.attack.concealed
}

const CHOICES: Partial<Record<FighterId, Choice>> = {
  mizaistom: (_, gap) =>
    gap <= 6 ? ['throw', 'standingLight'] : ['neutralSpecial', 'forwardLight'],
  rihan: (f, gap) =>
    f.predator?.watching && !f.predator.hunt
      ? ['finisher', ...(f.nenTactics?.slots ?? []), gap > 8 ? 'forwardLight' : 'standingLight']
      : [],
  lynch: interrogation,
  camilla: (f, gap) =>
    f.nen.mode === 'zetsu' ? (gap <= 5 ? ['throw', 'standingLight'] : ['forwardLight']) : [],
  bill: (f, gap) =>
    f.ryuWindow > 0
      ? gap <= 5
        ? ['throw', 'standingLight']
        : ['forwardLight', 'standingLight']
      : [],
}

export function encounterChoices(state: FightState, gap: number): readonly MoveSlot[] | null {
  const f = state.opponent
  if (f.y > 0 || !seesCombatBody(f) || f.nenTactics?.goal === 'recover') return []
  if (appraising(f, gap)) return null
  if (watchingCompliance(f, state.player)) return afterWarning(state, gap)
  return missionChoices(state, gap) ?? CHOICES[f.id]?.(f, gap) ?? []
}

function afterWarning(state: FightState, gap: number): readonly MoveSlot[] | null {
  const issued = state.player.crossGame?.issuedAt
  if (issued !== undefined && state.frame - issued < 42) return null
  return gap <= 6 ? ['throw', 'standingLight'] : ['forwardLight']
}

// These are voluntary choices passed through the regular aura controller.
export function encounterNen(state: FightState, gap: number) {
  const f = state.opponent
  if (!seesCombatBody(f) || f.nenTactics?.goal === 'recover' || f.auraExhausted || f.y > 0) return
  if (f.id === 'bill' && f.blocking && gap <= 12 && f.aura >= 30) return { aura: true, guard: true }
  return observation(state, gap)
}
function observation(state: FightState, gap: number) {
  const f = state.opponent
  if (f.id === 'rihan' && f.predator?.watching && !f.predator.sealFrames)
    return !f.blocking && f.aura >= 40 && gap > 10 ? { gyo: true } : undefined
  return missionNen(state, gap) ?? exposedAdvance(state, gap)
}

function exposedAdvance(state: FightState, gap: number) {
  const f = state.opponent
  if (
    f.id === 'camilla' &&
    !f.blocking &&
    gap >= 7 &&
    gap <= 16 &&
    f.health > f.maxHealth * 0.5 &&
    f.aura >= 30 &&
    !f.hitStun &&
    !f.knockdownFrames &&
    f.ryuWindow === 0
  )
    return { zetsuIntent: true }
}

function interrogation(f: ArcadeFighter, gap: number): readonly MoveSlot[] {
  const question = f.lynchQuestion
  if (gap > LYNCH_QUESTION_RANGE) return []
  const answered =
    question &&
    f.bodyAndSoulReplies?.some(
      (reply) =>
        reply.questioner === 'opponent' &&
        reply.question === question.id &&
        reply.frame > question.askedFrame,
    )
  if (!question || answered) return ['neutralSpecial']
  return gap > 8 ? ['forwardLight', 'standingLight'] : ['standingLight', 'standingHeavy']
}
