import type { ArenaHandoffResult } from '../arena/bridge'
import { MAX_AURA } from './aura'
import { wound, type WoundedLimb } from './nen/advanced'
import type { HuntState } from './state'
import { record } from './telemetry'

const ARENA_WOUNDS: readonly WoundedLimb[] = ['left-arm', 'right-arm', 'left-leg', 'right-leg']

/** Closes a Hunt contact resolved by Arena while preserving Hunt's one-reservoir rules. */
export function resolveArenaDuel(
  state: HuntState,
  result: ArenaHandoffResult,
  durationSeconds: number,
): HuntState {
  if (!state.duel || state.duel.outcome !== 'playing') return state

  const clock = state.clock + Math.max(0, result.elapsedSeconds)
  const playerPool = {
    ...state.duel.player.pool,
    available: Math.min(
      Math.max(0, MAX_AURA - state.duel.player.pool.committed),
      Math.max(0, result.playerAura),
    ),
  }
  const hunterPool = {
    ...state.duel.hunter.pool,
    available: Math.min(MAX_AURA, Math.max(0, result.opponentAura)),
  }
  const timedOut = clock >= durationSeconds
  const lost = !timedOut && result.outcome === 'lost'

  return {
    ...state,
    clock,
    duel: null,
    ledger: { ...state.ledger, pool: playerPool },
    hunter: { ...state.hunter, pool: hunterPool },
    outcome: timedOut ? 'timeUp' : result.outcome === 'won' ? 'eliminated' : 'caught',
    advancedNen: lost
      ? wound(state.advancedNen, ARENA_WOUNDS[Math.abs(state.duel.rng.seed) % ARENA_WOUNDS.length])
      : state.advancedNen,
    log: record(state.log, clock, {
      actor: 'player',
      kind: 'duelClosed',
      where: state.duel.spaceId,
    }),
  }
}
