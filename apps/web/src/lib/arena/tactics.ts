import { combatReducer } from '../combat/reducer'
import { STRIKE_RANGE } from '../combat/resolve'
import { distance } from '../combat/fighter'
import { readAura } from '../combat/perception'
import type { CombatState, BodyZone, CombatEvent } from '../combat/types'
import type { ArenaDifficulty } from './ai'
import type { Personality } from './personality'

export interface Tactics {
  style: Personality
  recent: BodyZone[]
  pending: BodyZone | null
  observedAt: number
  forecastAt: number
  attempts: number
  correct: number
  feints: number
  ignored: number
  ranged: number
  lastAction: number
  plan: 'press' | 'conceal' | 'counter' | null
}

type Think = { style: Personality; difficulty: ArenaDifficulty }
const memory = { initiate: 3, fighter: 5, master: 8 }
const patience = { initiate: 3, fighter: 2, master: 1 }

export function startTactics(style: Personality): Tactics {
  return {
    style,
    recent: [],
    pending: null,
    observedAt: -1,
    forecastAt: -1,
    attempts: 0,
    correct: 0,
    feints: 0,
    ignored: 0,
    ranged: 0,
    lastAction: -10,
    plan: null,
  }
}

/** An unobserved interruption cannot confirm or refute a prediction. */
export function learn(state: CombatState, event: CombatEvent, options: Think): CombatState {
  const t = state.tactics ?? startTactics(options.style)
  const recent = [...t.recent, event.zone].slice(-memory[options.difficulty])
  const tested = t.pending !== null && event.at - t.forecastAt <= 2
  const ranged =
    event.technique === 'hatsu' &&
    distance(state.player.position, state.opponent.position) > STRIKE_RANGE
  return {
    ...state,
    tactics: {
      ...t,
      recent,
      observedAt: event.at,
      pending: null,
      attempts: t.attempts + Number(tested),
      correct: t.correct + Number(tested && t.pending === event.zone),
      ranged: ranged ? t.ranged + 1 : Math.max(0, t.ranged - 1),
    },
  }
}

export function anticipate(recent: BodyZone[], level: ArenaDifficulty): BodyZone | null {
  const [last, prior, third, fourth] = recent.slice(-4).reverse()
  if (!last || last !== prior) {
    if (level === 'master' && prior && last === third && prior === fourth) return prior
    return null
  }
  if (level === 'initiate' && third !== last) return null
  return last
}

function guard(state: CombatState, zone: BodyZone) {
  const stop = combatReducer(state, { type: 'MOVE', side: 'opponent', vector: [0, 0] })
  const shift = combatReducer(stop, { type: 'RYU', side: 'opponent', guard: zone })
  return combatReducer(shift, { type: 'GUARD', side: 'opponent' })
}

function prepare(state: CombatState, t: Tactics, zone: BodyZone) {
  const defended = guard(state, zone)
  return {
    ...defended,
    tactics: {
      ...t,
      plan: 'counter' as const,
      pending: zone,
      forecastAt: state.clock,
      lastAction: state.clock,
    },
  }
}

function reaction(state: CombatState, t: Tactics, options: Think) {
  const reading = readAura(state.opponent, state.player)
  if (reading.koZone) return null // retain the standard Ken response
  if (reading.feintZone) {
    const fooled = t.feints < patience[options.difficulty]
    const updated = {
      ...t,
      feints: t.feints + 1,
      ignored: t.ignored + Number(!fooled),
      lastAction: state.clock,
    }
    if (fooled)
      return {
        ...guard(state, reading.feintZone),
        tactics: { ...updated, plan: 'counter' as const },
      }
    return commit(state, updated, false)
  }
  // Finish the response before predicting again. Otherwise a steady stream of
  // attacks can keep the opponent guarding forever.
  if (t.plan && state.clock - t.lastAction < 2) return null
  const prediction = anticipate(t.recent, options.difficulty)
  if (prediction && t.observedAt > t.forecastAt) return prepare(state, t, prediction)
  return null
}

function commit(state: CombatState, t: Tactics, conceal: boolean) {
  const ready = { ...state, tactics: { ...t, plan: null, lastAction: state.clock } }
  return combatReducer(ready, {
    type: 'IN',
    side: 'opponent',
    on: conceal && state.opponent.aura > 20,
  })
}

function bait(state: CombatState, t: Tactics) {
  const zone = readAura(state.opponent, state.player).guard ?? 'head'
  const feint = combatReducer(state, { type: 'FEINT', side: 'opponent', zone })
  if (feint === state) return null
  return { ...feint, tactics: { ...t, plan: 'conceal' as const, lastAction: state.clock } }
}

function adjust(state: CombatState, t: Tactics, zone: BodyZone | null): CombatState | null {
  switch (t.style) {
    case 'analyst':
    case 'cautious':
    case 'patient':
      return defense(state, t, zone)
    case 'manipulator':
      return bait(state, t)
    case 'provocateur':
      return provoke(state, t, zone)
    case 'opportunist':
      return punish(state, t)
    case 'impulsive':
      return commit(state, t, false)
    case 'covert':
      return commit(state, t, true)
  }
}

function counterRange(state: CombatState, t: Tactics, gap: number) {
  if (t.ranged < 2 || gap <= STRIKE_RANGE || state.clock - t.lastAction < 2) return null
  const [x, z] = state.player.position
  const lateral = combatReducer(state, {
    type: 'MOVE',
    side: 'opponent',
    vector: [z - state.opponent.position[1], state.opponent.position[0] - x],
  })
  return { ...lateral, tactics: { ...t, lastAction: state.clock, plan: 'press' as const } }
}

/** A decision either consumes a beat or commits to an attack through the usual moveset. */
export function tacticalDecision(
  state: CombatState,
  options: Think,
  gap: number,
): CombatState | null {
  if (state.legacyTactics || state.opponent.ko || state.opponent.cooldown > 0) return null
  const t = state.tactics ?? startTactics(options.style)
  const flank = counterRange(state, t, gap)
  if (flank) return flank
  if (gap > STRIKE_RANGE - 0.2) return null
  const response = reaction(state, t, options)
  if (response) return response
  if (t.plan && state.clock - t.lastAction < 2) return followThrough(state, t, options)
  return personalityMove(state, t, options)
}

function personalityMove(state: CombatState, t: Tactics, options: Think) {
  if (state.clock - t.lastAction < 1.6 || state.opponent.aura < 18) return null
  const reading = readAura(state.opponent, state.player)
  if (reading.koZone) return null
  if (!t.recent.length && !reading.intentZone && !state.player.recoveryWindow) return null
  if (options.difficulty === 'initiate' && t.recent.length < 2) return null
  return adjust(state, t, reading.intentZone)
}

function defense(state: CombatState, t: Tactics, zone: BodyZone | null): CombatState | null {
  switch (t.style) {
    case 'analyst':
      return combatReducer(
        guard(
          { ...state, tactics: { ...t, plan: 'counter', lastAction: state.clock } },
          zone ?? 'torso',
        ),
        { type: 'GYO', side: 'opponent', on: true },
      )
    case 'cautious': {
      const [x, z] = state.opponent.position
      const away = combatReducer(state, {
        type: 'EVADE',
        side: 'opponent',
        vector: [x - state.player.position[0], z - state.player.position[1]],
      })
      return away === state
        ? null
        : { ...away, tactics: { ...t, plan: 'press', lastAction: state.clock } }
    }
    case 'patient':
      return guard(
        { ...state, tactics: { ...t, plan: 'counter', lastAction: state.clock } },
        zone ?? 'torso',
      )
    default:
      return null
  }
}

function provoke(state: CombatState, t: Tactics, zone: BodyZone | null) {
  return zone ? bait(state, t) : null
}
function punish(state: CombatState, t: Tactics) {
  return state.player.recoveryWindow > 0 ? commit(state, t, false) : null
}

function followThrough(state: CombatState, t: Tactics, options: Think) {
  const attack = commit(state, t, t.plan === 'conceal')
  // A novice shifts aura back to the torso when leaving their defensive stance.
  if (options.difficulty !== 'initiate' || t.plan !== 'counter') return attack
  return combatReducer(attack, { type: 'RYU', side: 'opponent', guard: 'torso' })
}
