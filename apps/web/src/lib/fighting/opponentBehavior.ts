import { styleMatchup, type StyleRole } from './styleMatchups'
import { nenPsychologyProfile, type AuraResponse } from './nenPsychologyProfiles'
import { hiddenByTerrain } from './terrainSight'
import { combatSight } from './nenCombat/sight'
import type { FightState, FighterId, MoveSlot } from './types'
import type { OpponentHabits } from './opponentHabits'

export const behaviorNames = {
  analyst: ['Analyste', 'Analyst'],
  manipulator: ['Manipulateur', 'Manipulator'],
  predator: ['Prédateur', 'Predator'],
  strategist: ['Stratège', 'Strategist'],
  opportunist: ['Opportuniste', 'Opportunist'],
  cautious: ['Prudent', 'Cautious'],
  unpredictable: ['Imprévisible', 'Unpredictable'],
  adaptive: ['Adaptatif', 'Adaptive'],
}
export type Behavior = keyof typeof behaviorNames
// Arcade tuning derived from existing movement and psychology, independent of Nen affinity.
const profiles: Record<StyleRole, Record<AuraResponse, Behavior>> = {
  control: { observe: 'analyst', press: 'manipulator', guard: 'adaptive' },
  mobile: { observe: 'adaptive', press: 'unpredictable', guard: 'opportunist' },
  pressure: { observe: 'strategist', press: 'predator', guard: 'opportunist' },
  preparation: { observe: 'strategist', press: 'strategist', guard: 'strategist' },
  ranged: { observe: 'analyst', press: 'unpredictable', guard: 'cautious' },
  support: { observe: 'analyst', press: 'adaptive', guard: 'cautious' },
}

export function behaviorOf(id: FighterId) {
  return profiles[styleMatchup(id).role][nenPsychologyProfile(id).auraResponse]
}

export interface Exchange {
  at: number
  sequence: number
  blocked: boolean
  zone: NonNullable<FightState['impact']>['zone']
}

export function rememberExchange(state: FightState, memory: OpponentHabits, visible: boolean) {
  const hit = state.impact
  if (!hit || hit.attacker !== 'opponent' || hit.sequence === memory.lastContact) return memory
  const next = { ...memory, lastContact: hit.sequence }
  if (!visible || hit.avoided || hit.invulnerable) return next
  const entry = {
    at: state.frame,
    sequence: hit.sequence,
    blocked: hit.blocked || hit.parried,
    zone: hit.zone,
  }
  return { ...next, exchanges: [...(memory.exchanges ?? []).slice(-5), entry] }
}

function solo(state: FightState) {
  return state.mode === 'versus-ai' && !state.pvpSeat && !state.deathMatch && !state.spectatorView
}

export function behaviorAvailable(state: FightState) {
  return (
    solo(state) &&
    !state.parallelFuture &&
    !state.forecastSimulation &&
    !state.opponent.blackVoiceAutopilot &&
    combatSight(state.opponent) &&
    !hiddenByTerrain(state, 'opponent')
  )
}

interface Decision {
  age: number
  last?: Exchange
  blocks: number
  roll: number
  aura: number
}
type Plan = { wait?: boolean; prefer: MoveSlot[]; conserve?: boolean }

function changeLevel(last?: Exchange): MoveSlot[] {
  return last?.zone === 'feet' ? ['standingLight', 'forwardLight'] : ['lowLight', 'lowHeavy']
}

// Priorities only. Range, timing, resources and command admission still belong to the engine.
const decisions: Record<Behavior, (read: Decision) => Plan> = {
  analyst: ({ last, age, blocks }) => ({
    wait: !last && age < 14,
    prefer: blocks >= 2 ? changeLevel(last) : [],
  }),
  manipulator: ({ last, age }) => ({
    wait: !!last?.blocked && age < 12,
    prefer: last?.blocked ? ['throw', ...changeLevel(last)] : ['standingLight'],
  }),
  predator: ({ last, age }) => ({
    wait: !!last?.blocked && age < 18,
    prefer: last && !last.blocked ? ['forwardHeavy', 'standingHeavy'] : [],
  }),
  strategist: ({ last, age }) => ({
    prefer:
      last && age < 60
        ? last.blocked
          ? changeLevel(last)
          : ['forwardLight', 'standingHeavy']
        : ['standingLight'],
  }),
  opportunist: ({ last, age }) => ({
    prefer: last && age < 45 ? ['standingLight', 'forwardLight'] : [],
  }),
  cautious: ({ aura }) => ({
    conserve: aura < 35,
    prefer: aura < 35 ? ['standingLight', 'lowLight'] : [],
  }),
  unpredictable: ({ roll, age }) => ({
    wait: age < 12 && roll < 0.35,
    prefer: roll < 0.5 ? ['lowHeavy'] : ['forwardLight'],
  }),
  adaptive: ({ last, blocks }) => ({ prefer: blocks >= 2 ? changeLevel(last) : [] }),
}

export function behaviorPlan(state: FightState, roll: number) {
  const memory = state.opponent.observedHabits
  if (!memory || !behaviorAvailable(state) || state.opponent.attack || state.opponent.y > 0)
    return null
  const read = exchangeRead(memory, state.frame, roll)
  if (!read) return null
  return decisions[behaviorOf(state.opponent.id)]({ ...read, roll, aura: state.opponent.aura })
}

function exchangeRead(memory: OpponentHabits, frame: number, roll: number) {
  const history = (memory.exchanges ?? []).filter((e) => frame >= e.at && frame - e.at <= 300)
  const last = history.at(-1)
  const first = memory.sightings.at(-1)
  if (!first && !last) return null
  const age = frame - (last?.at ?? first!.at)
  if (age < 0 || age > 120 || (age > 30 && roll > 0.5)) return null
  const blocks = history.slice(-3).filter((e) => e.blocked).length
  return { age, last, blocks }
}

function regular(period: number, previous: number) {
  return period >= 18 && period <= 100 && Math.abs(period - previous) <= 5
}

/** Predict one short window from observed cadence. A late or different follow-up invalidates it. */
export function expectsLow(state: FightState) {
  const memory = state.opponent.observedHabits
  if (!memory || !behaviorAvailable(state)) return false
  const recent = memory.sightings.slice(-3)
  if (recent.length !== 3 || !recent.every((e) => e.kind === 'low')) return false
  const [a, b, c] = recent
  const period = c.at - b.at
  if (!regular(period, b.at - a.at)) return false
  const lead = behaviorOf(state.opponent.id) === 'adaptive' ? 8 : 4
  const until = c.at + period - state.frame
  return until >= -3 && until <= lead && Math.abs(state.opponent.x - state.player.x) <= 14
}

export function behaviorSummary(state: FightState, language: 'fr' | 'en') {
  const memory = state.opponent.observedHabits
  if (!memory || !solo(state)) return null
  const fr = language === 'fr'
  const profile = behaviorNames[behaviorOf(state.opponent.id)][fr ? 0 : 1]
  const history = memory.exchanges ?? []
  const blocks = history.filter((e) => e.blocked).length
  const label = fr ? 'Profil IA' : 'CPU profile'
  const notes = fr ? 'indices en mémoire' : 'remembered cues'
  const guard = fr ? 'contacts défendus' : 'contacts defended'
  const sample = history.length ? ` · ${blocks}/${history.length} ${guard}` : ''
  return `${label} · ${profile} · ${memory.sightings.length} ${notes}${sample}`
}
