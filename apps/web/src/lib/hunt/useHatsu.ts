import { planHatsuCast } from '../nen/cast'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import { PARALLEL_FUTURE_WINDOW_SECONDS } from '@black-whale/ability-modules'
import { openFuture, readDowsing, type HuntHatsuState } from './hatsu'
import { plannedMove } from './hunter/royalTactics'
import type { HuntState } from './state'
import { record } from './telemetry'
import { dowsingTrace } from './traces'

export function canUseHuntAbility(state: HuntState) {
  if (state.duel) return false
  if (state.hatsu.id === 'dowsing-chain' && !state.player.atRest) return false
  if (state.hatsu.id === 'parallel-future' && !canForecast(state)) return false
  return planHatsuCast(state.hatsu.id, {
    mode: state.player.nen,
    conscious: state.outcome === 'playing',
  }).allowed
}

function canForecast(state: HuntState) {
  return (
    state.hatsu.window <= 0 &&
    plannedMove(state.hunter, state.terrain).delay <= PARALLEL_FUTURE_WINDOW_SECONDS
  )
}

export function useHatsu(state: HuntState): HuntState {
  if (!canUseHuntAbility(state) || state.hatsu.id === 'bungee-gum') return state

  return state.hatsu.id === 'parallel-future' ? useParallelFuture(state) : useDowsing(state)
}

function useParallelFuture(state: HuntState): HuntState {
  const intent = plannedMove(state.hunter, state.terrain)
  const hatsu = openFuture(state.hatsu, intent.room)
  return withHatsuUse(state, { ...hatsu, forecastAt: state.clock + intent.delay })
}

function useDowsing(state: HuntState): HuntState {
  const trails = state.hunter.royal
    ? state.traces.filter((event) => state.clock - event.createdAt <= 15)
    : state.traces
  const trace = dowsingTrace(trails, { terrain: state.terrain, now: state.clock })
  return withHatsuUse(state, {
    ...readDowsing(
      state.hatsu,
      trace ? bearingOfTrace(state.player.position, trace.position) : null,
    ),
    checkedAt: state.clock,
    dowsingSpaceId: trace?.spaceId,
  })
}

function withHatsuUse(state: HuntState, hatsu: HuntHatsuState): HuntState {
  if (hatsu.uses === state.hatsu.uses) return state
  return {
    ...state,
    hatsu,
    log: record(state.log, state.clock, {
      actor: 'player',
      kind: 'usedHatsu',
      where: state.player.spaceId,
    }),
  }
}

function bearingOfTrace(from: Vec2, to: Vec2): Vec2 | null {
  const dx = to[0] - from[0]
  const dz = to[1] - from[1]
  const gap = Math.hypot(dx, dz)
  return gap === 0 ? null : [dx / gap, dz / gap]
}
