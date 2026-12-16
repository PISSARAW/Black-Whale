import { REACH_PLANS, REACH_SWAY, REACH_NEN, REACH_STEPS } from './reachDecisions'
import {
  INITIATIVE_PLANS,
  INITIATIVE_SWAY,
  INITIATIVE_NEN,
  INITIATIVE_STEPS,
} from './initiativeDecisions'
import {
  PREPARATION_PLANS,
  PREPARATION_SWAY,
  PREPARATION_NEN,
  PREPARATION_STEPS,
} from './preparationDecisions'
import { POSITION_PLANS, POSITION_SWAY, POSITION_NEN, POSITION_STEPS } from './positionDecisions'
import { TEMPO_PLANS, TEMPO_SWAY, TEMPO_NEN, TEMPO_STEPS } from './tempoDecisions'
import { facingOutward, FIELD_SWAY, FIELD_PLANS, FIELD_NEN } from './fieldDecisions'
import { controlledEntities } from './preparationActions'
import { preparationCheck } from './preparationRequirements'
import { comboMasterMonitoring } from './comboMasterAvailability'
import { secretWindowNenActive } from './secretWindowAccess'
import { MOONLIGHT_SIGNING_RANGE } from './moonlightContract'
import type { MoonlightClauseId } from './moonlightClauses'
import type { ArcadeFighter, FighterId, FightState, MoveSlot, FightInput } from './types'

type Plan = (s: FightState, gap: number) => readonly MoveSlot[]
type Step = (f: ArcadeFighter, gap: number) => -1 | 0 | 1 | undefined
type Nen = (s: FightState, gap: number) => Partial<FightInput> | undefined

// Only already recorded body cues. A pattern is an opportunity to change
// approach, never a guaranteed counter or the answer to an unseen technique.
function repeatedGuard(f: ArcadeFighter) {
  const history = f.observedHabits
  if (!history?.exchanges) return false
  const recent = history.exchanges.slice(-2)
  return recent.length === 2 && recent.every((e) => e.blocked && history.lastFrame - e.at <= 180)
}
function testGuard(f: ArcadeFighter): readonly MoveSlot[] {
  const history = f.observedHabits
  if (!history) return []
  const last = history.exchanges?.at(-1)
  if (!last?.blocked || history.lastFrame - last.at > 100) return []
  return last.zone === 'feet' ? ['standingLight', 'forwardLight'] : ['lowLight', 'standingLight']
}
function alerted(f: ArcadeFighter) {
  return f.comboMaster?.alert?.incoming && comboMasterMonitoring(f)
}
function monitoring(f: ArcadeFighter) {
  return (
    f.secretWindow?.mode !== 'listening' &&
    f.secretWindow?.target === 'player' &&
    secretWindowNenActive(f)
  )
}
function currentReport(s: FightState) {
  const f = s.opponent
  const feed = f.secretWindow
  if (!feed || !monitoring(f)) return
  if ((feed.targetMember ?? 0) !== (s.teamMatch?.seats.player.active ?? 0)) return
  const age = s.frame - feed.observation.frame
  if (age < 0 || age > 18) return
  return feed.observation.action
}
function surveillance(s: FightState, gap: number): readonly MoveSlot[] {
  const action = currentReport(s)
  if (action === 'guard') return ['lowLight', 'backHeavy']
  if (action === 'walk' || action === 'heavy') return ['backHeavy', 'standingLight']
  if (!s.opponent.secretWindow && gap <= 6) return ['neutralSpecial', 'standingLight']
  if (!s.opponent.secretWindowListening && gap >= 14) return ['downSpecial']
  return []
}
function courier(s: FightState, gap: number): readonly MoveSlot[] {
  if (controlledEntities(s, 'opponent', 'cluck').length)
    return gap <= 7 ? ['backHeavy', 'standingLight'] : ['forwardLight']
  if (preparationCheck(s, 'opponent', 'cluck:neutralSpecial').ready) return ['neutralSpecial']
  if (s.opponent.ryuWindow > 0) return ['forwardLight', 'standingLight']
  return []
}

export function declinedOffer(s: FightState) {
  const outcome = s.moonlight?.outcome
  return (
    s.opponent.id === 'longhi' &&
    outcome?.side === 'player' &&
    (outcome.kind === 'refused' || outcome.kind === 'expired')
  )
}

// Select only from the public menu. The recipient can still decline.
export function proposedTerms(s: FightState): MoonlightClauseId {
  if (s.opponent.aura < 45) return 'truce'
  return 'bare-hands'
}

const SWAY: Partial<Record<FighterId, (f: ArcadeFighter) => boolean>> = {
  ...FIELD_SWAY,
  ...TEMPO_SWAY,
  ...POSITION_SWAY,
  ...PREPARATION_SWAY,
  ...INITIATIVE_SWAY,
  ...REACH_SWAY,
  furykov: (f) => Boolean(alerted(f)) || testGuard(f).length > 0,
  cluck: (f) => f.ryuWindow === 0,
  beyond: (f) => !repeatedGuard(f) && f.nen.mode !== 'ren',
  longhi: (f) => !f.moonlightZetsu,
  musse: monitoring,
}
export function missionSway(f: ArcadeFighter) {
  return SWAY[f.id]?.(f)
}

const PLANS: Partial<Record<FighterId, Plan>> = {
  ...FIELD_PLANS,
  ...TEMPO_PLANS,
  ...POSITION_PLANS,
  ...PREPARATION_PLANS,
  ...INITIATIVE_PLANS,
  ...REACH_PLANS,
  furykov: ({ opponent: f }) => (alerted(f) ? ['backHeavy', 'standingLight'] : testGuard(f)),
  cluck: courier,
  beyond: ({ opponent: f }, gap) =>
    repeatedGuard(f)
      ? gap < 6
        ? ['throw', 'lowLight']
        : ['lowLight', 'forwardLight']
      : gap > 8
        ? ['forwardHeavy', 'forwardLight']
        : [],
  longhi: (s, gap) => {
    if (declinedOffer(s))
      return gap <= 7 ? ['backHeavy', 'standingLight'] : ['forwardLight', 'lowLight']
    return gap <= MOONLIGHT_SIGNING_RANGE ? ['neutralSpecial'] : []
  },
  musse: surveillance,
}
export function missionChoices(s: FightState, gap: number) {
  return PLANS[s.opponent.id]?.(s, gap)
}

export const MISSION_STEPS: Partial<Record<FighterId, Step>> = {
  ...TEMPO_STEPS,
  ...POSITION_STEPS,
  ...PREPARATION_STEPS,
  ...INITIATIVE_STEPS,
  ...REACH_STEPS,
  padaille: (f, gap) => (f.padailleTool && gap > 7 ? 1 : undefined),
  sayird: (f, gap) => (f.ryuWindow > 0 && gap > 6 ? 1 : undefined),
  terebellum: (f, gap) => (f.ryuWindow > 0 ? (gap > 5 ? 1 : 0) : undefined),
  voconte: (f, gap) => (f.ryuWindow > 0 && gap < 7 ? -1 : undefined),
  yokotani: (f, gap) => (facingOutward(f) && gap > 8 ? 1 : undefined),
  furykov: (f, gap) => (alerted(f) ? (gap < 10 ? -1 : 0) : undefined),
  cluck: (f, gap) => (f.ryuWindow > 0 && gap > 6 ? 1 : undefined),
  beyond: (f, gap) => (repeatedGuard(f) ? (gap > 5 ? 1 : 0) : undefined),
  longhi: (f, gap) => (f.moonlightZetsu && gap < 9 ? -1 : undefined),
  musse: (f, gap) => (monitoring(f) ? (gap < 10 ? -1 : gap > 16 ? 1 : 0) : undefined),
}

const MISSION_NEN: Partial<Record<FighterId, Nen>> = {
  ...FIELD_NEN,
  ...TEMPO_NEN,
  ...POSITION_NEN,
  ...PREPARATION_NEN,
  ...INITIATIVE_NEN,
  ...REACH_NEN,
  furykov: ({ opponent: f }) => (alerted(f) ? { gyo: true } : undefined),
  cluck: (s) =>
    controlledEntities(s, 'opponent', 'cluck').length && s.opponent.blocking
      ? { aura: true, guard: true }
      : undefined,
  beyond: ({ opponent: f }, gap) =>
    gap > 8 && gap < 16 && !f.blocking && !repeatedGuard(f) ? { aura: true } : undefined,
  longhi: (s) =>
    declinedOffer(s) && s.opponent.blocking ? { aura: true, guard: true } : undefined,
  musse: (s) => (currentReport(s) === 'concealed-gesture' ? { gyo: true } : undefined),
}
export function missionNen(s: FightState, gap: number) {
  if (s.opponent.aura < 30 || s.opponent.nen.ko || s.opponent.moonlightZetsu) return
  if (s.moonlight?.active?.terms === 'no-ken') return
  return MISSION_NEN[s.opponent.id]?.(s, gap)
}
