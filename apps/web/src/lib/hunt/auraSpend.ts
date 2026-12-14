import type { HuntAction, HuntState } from './state'

export function withAuraSpend(state: HuntState, player: number, hunter: number): HuntState {
  if (player <= 0 && hunter <= 0) return state
  return {
    ...state,
    auraSpent: {
      player: (state.auraSpent?.player ?? 0) + Math.max(0, player),
      hunter: (state.auraSpent?.hunter ?? 0) + Math.max(0, hunter),
    },
  }
}

export function accountAction(before: HuntState, after: HuntState, action: HuntAction): HuntState {
  if (before === after) return after
  if (action.type === 'SWEEP' || action.type === 'SHU')
    return withAuraSpend(after, before.ledger.pool.available - after.ledger.pool.available, 0)
  if (action.type === 'DUEL' && before.duel && after.duel)
    return withAuraSpend(
      after,
      before.duel.player.pool.available - after.duel.player.pool.available,
      0,
    )
  return after
}
