import { withAuraSpend } from './auraSpend'
import { duelReducer } from './duel/reducer'
import { tickHatsu } from './hatsu'
import { playHunter } from './hunter/duel'
import type { HuntWorld } from './loop'
import { wound, type WoundedLimb } from './nen/advanced'
import { GAME_LENGTH } from './outcome'
import type { HuntState } from './state'
import { record } from './telemetry'

/**
 * The duel's own tick. Breaking away hands the game back to the hunt with the
 * reservoir the duel left, which is the point of a rupture: it is a retreat,
 * not a reset.
 */
export function advanceDuel(state: HuntState, world: HuntWorld): HuntState {
  const { dt, durationSeconds = GAME_LENGTH } = world
  const opening = state.duel!
  const ticked = duelReducer(opening, { type: 'TICK', dt })
  const duel = inOpening(state) || ticked.outcome !== 'playing' ? ticked : playHunter(ticked, dt)
  const carried = withAuraSpend(
    {
      ...state,
      clock: state.clock + dt,
      duel,
      hatsu: tickHatsu(state.hatsu, dt),
      ledger: { ...state.ledger, pool: duel.player.pool },
      hunter: { ...state.hunter, pool: duel.hunter.pool, held: duel.hunter.held },
    },
    opening.player.pool.available - duel.player.pool.available,
    opening.hunter.pool.available - duel.hunter.pool.available,
  )

  if (carried.clock + 1e-8 >= durationSeconds && duel.outcome !== 'lost') {
    return {
      ...carried,
      outcome: 'timeUp',
      log: record(carried.log, carried.clock, {
        actor: 'player',
        kind: 'duelClosed',
        where: duel.spaceId,
      }),
    }
  }

  if (duel.outcome === 'playing') return carried
  if (duel.outcome === 'broke') return backToTheHunt(carried, world.royalPatrol)
  const advancedNen =
    duel.outcome === 'lost'
      ? wound(carried.advancedNen, woundFor(duel.rng.seed))
      : carried.advancedNen
  return {
    ...carried,
    advancedNen,
    outcome: duel.outcome === 'won' ? 'eliminated' : 'caught',
    log: record(carried.log, carried.clock, {
      actor: 'player',
      kind: 'duelClosed',
      where: duel.spaceId,
    }),
  }
}

function inOpening(state: HuntState): boolean {
  return state.duelOpenedAt !== undefined && state.clock - state.duelOpenedAt < 1
}

const WOUNDS: readonly WoundedLimb[] = ['left-arm', 'right-arm', 'left-leg', 'right-leg']

function woundFor(seed: number): WoundedLimb {
  return WOUNDS[Math.abs(seed) % WOUNDS.length]
}

function backToTheHunt(state: HuntState, royalPatrol?: true): HuntState {
  const duel = state.duel!
  return {
    ...state,
    duel: null,
    outcome: 'playing',
    player: { ...state.player, nen: 'zetsu' },
    contactProtectedUntil: state.clock + (royalPatrol ? 3 : 1.5),
    duelOpenedAt: undefined,
    ledger: { ...state.ledger, pool: duel.player.pool },
    hunter: { ...state.hunter, pool: duel.hunter.pool, held: duel.hunter.held },
    log: record(state.log, state.clock, {
      actor: 'player',
      kind: 'duelClosed',
      where: duel.spaceId,
    }),
  }
}
