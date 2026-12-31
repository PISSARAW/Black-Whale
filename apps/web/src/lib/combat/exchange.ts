import { ringOut, strike } from './strike'
import { lineOfSightClear } from './resolve'
import { releaseBufferedMove } from './fightingMove'
import { clashExchange, settleFightingMove, throwOpening } from './moveChain'
import { engageClashKo, expireClashKo, spentKo, usesClashNen } from './clashNen'
import { resolveMovement, wallsNear } from '../tour/navigation'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import {
  distance,
  normalise,
  replace,
  EVADE_COST,
  EVADE_DISTANCE,
  KO_COST,
  KO_WINDUP,
  STRIKE_WINDUP,
} from './fighter'
import { otherSide, type BodyZone, type CombatSide, type CombatState } from './types'

export { outcomeOf, ringOut, strike, type StrikeRequest } from './strike'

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
