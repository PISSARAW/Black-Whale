import { it, expect } from 'vitest'
import { arenaFightingMove, ARENA_FIGHTERS } from './fighting'
import { combatReducer, initialCombatState } from '../combat/reducer'
import { troupeMember } from '../fighting/troupeMembership'
import type { CombatSide, CombatState } from '../combat/types'
import type { FighterId } from '../fighting/types'
function challenge(side: CombatSide, rival: FighterId | undefined, blocked: boolean) {
  const other = side === 'player' ? 'opponent' : 'player'
  const terrain = initialCombatState().terrain
  const state: CombatState = {
    ...initialCombatState({
      playerAt: [0, 0],
      opponentAt: [2, 0],
      terrain: {
        ...terrain,
        walls: blocked ? [{ spaceId: 'test', start: [1, -1], end: [1, 1] }] : [],
      },
    }),
    fighters: { [side]: 'kurapika', [other]: rival },
  }
  const action = arenaFightingMove({
    side,
    fighterId: 'kurapika',
    slot: 'neutralSpecial',
    position: state[side].position,
    heading: side === 'player' ? Math.PI / 2 : -Math.PI / 2,
  })
  const after = combatReducer(state, action)
  if (blocked || !rival) expect(after).toBe(state)
  else if (troupeMember(rival)) expect(after[other]).toMatchObject({ mode: 'zetsu', bound: 3.5 })
  else {
    expect(after[side].condition).toBe('ko')
    expect(after[other]).toEqual(state[other])
  }
}
it.each([...ARENA_FIGHTERS.map((f) => f.id), undefined])(
  'Chain Jail from the special key against %s',
  (rival) => {
    for (const side of ['player', 'opponent'] as const)
      for (const blocked of [true, false]) challenge(side, rival, blocked)
  },
)
