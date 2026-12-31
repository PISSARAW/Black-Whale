import { onTerrain } from '../arena/pursuitMap'
import { resolveExchange, lineOfSightClear } from './resolve'
import { applyArenaParry } from './parry'
import { releaseBufferedMove } from './fightingMove'
import { clashExchange, settleFightingMove, throwOpening } from './moveChain'
import { engageClashKo, expireClashKo, spentKo, usesClashNen } from './clashNen'
import { resolveMovement, wallsNear } from '../tour/navigation'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import {
  applyPush,
  distance,
  exchangeRecovery,
  normalise,
  replace,
  EVADE_COST,
  EVADE_DISTANCE,
  KO_COST,
  KO_WINDUP,
  SCORE_TO_WIN,
  STRIKE_WINDUP,
} from './fighter'
import {
  otherSide,
  type BodyZone,
  type CombatSide,
  type CombatState,
  type FighterState,
  type Impact,
} from './types'
import { recordArenaWound } from './wounds'

/** One blow, described fully enough that the resolver needs nothing else. */
export interface StrikeRequest {
  state: CombatState
  side: CombatSide
  zone: BodyZone
  technique: 'strike' | 'ko' | 'hatsu'
  power?: number
  range?: number
  targetAt?: Vec2
  recovery?: number
  hitstop?: number
  moveId?: string
  /** Strongest impact allowed, from a Clash move's authored damage. */
  ceiling?: Impact
  grade?: import('./clashGrade').ExchangeGrade
  /** Points the running combo has already scored; the exchange only adds what exceeds them. */
  scored?: number
}

/**
 * What happens when two fighters actually meet: a blow is prepared, thrown,
 * resolved, and the board settles — tethers pull, an intent that came due
 * lands, a body pushed past the edge is out.
 *
 * The reducer above decides which of these an action calls for. This decides
 * what each one does.
 */

export function advanceTethers(state: CombatState, dt: number): CombatState {
  let current = state
  const live = state.tethers
    .map((tether) => ({ ...tether, remaining: tether.remaining - dt }))
    .filter((tether) => tether.remaining > 0)
    .filter((tether) => {
      if (state.legacyHatsu || tether.anchor) return true
      const from = state[tether.owner].position
      const to = state[tether.subject].position
      return distance(from, to) <= 10 && lineOfSightClear(state.terrain.walls, from, to)
    })
  for (const tether of live) {
    const subject = current[tether.subject]
    const anchor = tether.anchor ?? current[otherSide(tether.subject)].position
    const gap = distance(subject.position, anchor)
    if (gap <= tether.restLength) continue
    const direction = normalise([anchor[0] - subject.position[0], anchor[1] - subject.position[1]])
    const pull = Math.min(gap - tether.restLength, 2.8 * dt)
    const proposed: Vec2 = [
      subject.position[0] + direction[0] * pull,
      subject.position[1] + direction[1] * pull,
    ]
    const position = resolveMovement(subject.position, proposed, {
      walls: wallsNear(current.terrain.walls, subject.position, pull + 1),
      radius: 0.45,
    })
    current = replace(current, tether.subject, { ...subject, position })
  }
  return { ...current, tethers: live }
}

export function landReadyIntent(state: CombatState): CombatState {
  let current = state
  for (const side of ['player', 'opponent'] as const) {
    const intent = current[side].intent
    if (!intent || intent.remaining > 0 || current.outcome !== 'playing') continue
    const before = replace(current, side, { ...current[side], intent: null })
    const opening = throwOpening(before, side, intent)
    const struck = strike({
      state: opening.state,
      side,
      zone: opening.zone,
      technique: intent.technique ?? 'strike',
      targetAt: intent.targetAt,
      power: intent.power,
      range: intent.range,
      recovery: intent.recovery,
      hitstop: intent.hitstop,
      moveId: intent.moveId,
      ...clashExchange(current, intent),
    })
    current = intent.moveId
      ? releaseBufferedMove(
          spentKo(settleFightingMove({ before, after: struck, side, intent }), side),
          side,
        )
      : struck
  }
  return current
}

export function evade(state: CombatState, side: CombatSide, vector: Vec2): CombatState {
  const fighter = state[side]
  if (fighter.condition !== 'ready' || fighter.aura < EVADE_COST || fighter.cooldown > 0)
    return state
  const direction = normalise(vector)
  const proposed: Vec2 = [
    fighter.position[0] + direction[0] * EVADE_DISTANCE,
    fighter.position[1] + direction[1] * EVADE_DISTANCE,
  ]
  const position = resolveMovement(fighter.position, proposed, {
    walls: wallsNear(state.terrain.walls, fighter.position, EVADE_DISTANCE + 1),
    radius: 0.45,
  })
  return ringOut(
    replace(state, side, {
      ...fighter,
      aura: fighter.aura - EVADE_COST,
      position,
      movement: [0, 0],
      cooldown: 0.32,
      intent: null,
    }),
  )
}

export function ringOut(state: CombatState): CombatState {
  const playerIn = onTerrain(state.terrain, state.player.position)
  const opponentIn = onTerrain(state.terrain, state.opponent.position)
  if (!playerIn) return { ...state, outcome: 'lost' }
  if (!opponentIn) return { ...state, outcome: 'won' }
  return state
}

export function landReadyKo(state: CombatState): CombatState {
  if (usesClashNen(state)) return expireClashKo(state)
  let current = state
  if (current.player.ko && current.player.ko.remaining <= 0) {
    current = strike({
      state: current,
      side: 'player',
      zone: current.player.ko.zone,
      technique: 'ko',
    })
  }
  if (current.outcome === 'playing' && current.opponent.ko && current.opponent.ko.remaining <= 0) {
    current = strike({
      state: current,
      side: 'opponent',
      zone: current.opponent.ko.zone,
      technique: 'ko',
    })
  }
  return current
}

export function strike(request: StrikeRequest): CombatState {
  const { state, side, technique } = request
  const attacker = state[side]
  if (attacker.cooldown > 0 || attacker.condition !== 'ready') return state
  if (technique === 'strike' && attacker.ko && !request.grade) return state

  const defenderSide = otherSide(side)

  const result = resolveStrike(request, attacker, defenderSide)
  const { scored, event, contactFreeze } = scoreStrike(request, result, defenderSide)
  const defender = struckDefender(request, result)
  const outcome = outcomeOf(side, { attacker: scored, defender }, state)
  return ringOut({
    ...state,
    [side]: scored,
    [defenderSide]: defender,
    lastEvent: event,
    hitstop: Math.max(state.hitstop, contactFreeze),
    outcome,
  })
}

export function outcomeOf(
  side: CombatSide,
  { attacker, defender }: { attacker: FighterState; defender: FighterState },
  state: CombatState,
) {
  if (defender.condition !== 'ko' && (state.objective || attacker.score < SCORE_TO_WIN))
    return 'playing' as const
  return side === 'player' ? ('won' as const) : ('lost' as const)
}

export function chargeKo(state: CombatState, side: CombatSide, zone: BodyZone): CombatState {
  if (usesClashNen(state)) return engageClashKo(state, side, zone)
  const fighter = state[side]
  if (
    fighter.aura < KO_COST ||
    fighter.mode === 'zetsu' ||
    fighter.ken ||
    fighter.ko ||
    fighter.condition !== 'ready'
  ) {
    return state
  }
  return replace(state, side, {
    ...fighter,
    aura: fighter.aura - KO_COST,
    guard: zone,
    ko: { zone, remaining: KO_WINDUP },
  })
}

export function prepareStrike(state: CombatState, side: CombatSide, zone: BodyZone): CombatState {
  const fighter = state[side]
  if (fighter.condition !== 'ready' || fighter.cooldown > 0 || fighter.ko || fighter.intent)
    return state
  return replace(state, side, {
    ...fighter,
    intent: { zone, remaining: STRIKE_WINDUP, targetAt: state[otherSide(side)].position },
    movement: [0, 0],
    feint: null,
  })
}

type StrikeResult = ReturnType<typeof applyArenaParry>

function resolveStrike(request: StrikeRequest, attacker: FighterState, defenderSide: CombatSide) {
  const { state, side, zone, technique } = request
  return applyArenaParry({
    before: state,
    result: resolveExchange({
      attacker: technique === 'ko' ? { ...attacker, ko: null } : attacker,
      defender: state[defenderSide],
      attackerSide: side,
      zone,
      technique,
      clock: state.clock,
      walls: state.terrain.walls,
      power: request.power ?? (attacker.empowered > 0 ? 1.3 : 1),
      range: request.range,
      targetAt: request.targetAt,
      recovery: request.recovery,
      ceiling: request.ceiling,
      grade: request.grade,
    }),
  })
}

function scoreStrike(request: StrikeRequest, result: StrikeResult, defenderSide: CombatSide) {
  const { state, technique } = request
  const owed = Math.max(0, result.event.points - (request.scored ?? 0))
  const counterBonus = state[defenderSide].recoveryWindow > 0 && owed > 0 ? 1 : 0
  const contactFreeze = result.event.impact === 'miss' ? 0 : (request.hitstop ?? 0)
  const event = {
    ...result.event,
    points: owed + counterBonus,
    ...(request.moveId ? { moveId: request.moveId } : {}),
    ...(contactFreeze > 0 ? { hitstop: contactFreeze } : {}),
  }
  const scored = {
    ...result.attacker,
    score: result.attacker.score + event.points,
    recoveryWindow: exchangeRecovery(technique),
    feint: null,
  }

  return { event, contactFreeze, scored }
}

function struckDefender(request: StrikeRequest, result: StrikeResult) {
  const { state } = request
  const connected = result.event.impact !== 'miss' && result.event.impact !== 'blocked'
  const pushed = applyPush({
    attacker: result.attacker,
    defender: result.defender,
    impact: result.event.impact,
    walls: state.terrain.walls,
  })
  const interrupted = connected
    ? {
        ...pushed,
        intent: null,
        receivedDamage: (pushed.receivedDamage ?? 0) + Math.max(1, result.event.points),
      }
    : pushed
  return recordArenaWound(interrupted, request.moveId, result.event.impact)
}
