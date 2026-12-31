import { expect, it } from 'vitest'
import {
  beginFight,
  createFight,
  nextRound,
  performAttack,
  tickFight,
} from '@black-whale/clash/engine'
import { arenaObjects } from '@black-whale/clash/arenaActions'
import { resolveTerrainImpact } from '@black-whale/clash/terrainImpact'
import { advanceKameos } from '@black-whale/clash/kameos/runtime'
import { withKameos } from '@black-whale/clash/kameos/state'
import { kameoBadge } from './kameos/hud'
import { bodyPlan } from '@black-whale/clash/fightBodyMotion'
import { FIGHTING_ROSTER } from '@black-whale/clash/roster'
import { personalRecovery, readyRhythm } from '@black-whale/clash/fightBodyRhythm'
import { EMPTY_INPUT, type FightState, type FightSide } from '@black-whale/clash/types'
import { otherSide } from '@black-whale/clash/frameData'

function duel() {
  return beginFight(
    createFight('bill', 'gel', {
      mode: 'versus-local',
      environment: { stageId: 'observation-deck', arenaInteractions: true, immersive: true },
    }),
  )
}
function firstHit() {
  const state = duel()
  state.player.x = 19
  state.opponent.x = 24
  let next = performAttack(state, 'player', 'heavy')
  for (let i = 0; i < 60 && !next.impact; i++)
    next = tickFight(next, EMPTY_INPUT, { dt: 1 / 60, ai: false, opponentInput: EMPTY_INPUT })
  expect(next.impact?.damage).toBeGreaterThan(0)
  return next.impact!
}
it.each([1, -1])('sweeps knockback into cover once, direction %i', (direction) => {
  const state = duel()
  const crate = arenaObjects(state)[0]
  state.opponent.x = crate.x - direction * 7
  const impact = { ...firstHit(), damage: 10, knockdown: true }
  const move = { ...state, impact, opponent: { ...state.opponent, x: crate.x + direction * 8 } }
  const hit = resolveTerrainImpact(state, move)
  expect(hit.impact?.wallSplat).toBe(true)
  expect((crate.x - hit.opponent.x) * direction).toBeGreaterThan(5.5)
  expect(arenaObjects(hit)[0].health).toBe(crate.health - 6)
  expect(resolveTerrainImpact(hit, hit)).toBe(hit)
  const next = nextRound({ ...hit, phase: 'finished', matchWinner: null })
  expect(next.roundNumber).toBe(2)
  expect(arenaObjects(next)[0].health).toBe(crate.health - 6)
  move.arena!.tether.player = { kind: 'gum', objectId: crate.id, pulling: true }
  const broken = resolveTerrainImpact(state, { ...move, impact: { ...impact, damage: 200 } })
  expect(arenaObjects(broken).some((e) => e.id === crate.id)).toBe(false)
  expect(broken.arena!.tether.player).toBeUndefined()
  expect(move.arena!.tether.player).toBeDefined()
  expect(broken.opponent.x).toBe(move.opponent.x)
  expect(arenaObjects(state)[0].health).toBe(crate.health)
  const block = resolveTerrainImpact(state, { ...move, impact: { ...impact, blocked: true } })
  expect(arenaObjects(block)[0].health).toBe(crate.health)
  expect(block.opponent.x).toBe(crate.x - direction * 5.5)
})
function support(side: FightSide): FightState {
  const state = beginFight(
    withKameos(createFight('bill', 'gel', { mode: 'versus-local' }), { [side]: 'morena' }),
  )
  const other = otherSide(side)
  state[other] = { ...state[other], x: 52, hitStun: 3, comboHits: 2 }
  const slot = state.kameos![side]!
  state.kameos![side] = {
    ...slot,
    phase: 'acting',
    phaseFrames: 11,
    call: 'forward',
    fighter: { ...slot.fighter, x: 46 },
  }
  return state
}
it.each(['player', 'opponent'] as const)(
  'compares the same grounded opening with and without support for %s',
  (side) => {
    const state = support(side)
    const other = otherSide(side)
    const solo = advanceKameos({ ...state, kameos: undefined }, {})
    const relay = advanceKameos(state, {})
    expect(relay[other].hitStun).toBe(solo[other].hitStun + 4)
    expect(relay[other].comboHits).toBe(solo[other].comboHits)
    expect(relay[other].health).toBe(solo[other].health)
    expect(advanceKameos(relay, {})[other].hitStun).toBe(relay[other].hitStun)
    expect(kameoBadge(relay, side, 'fr')?.status).toContain('Relais')
    for (const change of [
      { blocking: true },
      { y: 4 },
      { knockdownFrames: 4 },
      { comboHits: 0 },
      { x: 80 },
    ]) {
      const missed = advanceKameos({ ...state, [other]: { ...state[other], ...change } }, {})
      expect(missed[other].hitStun).toBe(3)
    }
    state.kameos![side]!.fighter.hitStun = 1
    const interrupted = advanceKameos(state, {})
    expect(interrupted[other].hitStun).toBe(3)
    expect(interrupted.kameos![side]!.phase).toBe('leaving')
  },
)
it.each(FIGHTING_ROSTER.map((f) => f.id))(
  '%s shows exertion in guard without changing neutral timing or disclosing reserves',
  (id) => {
    const fighter = createFight(id, 'gel').player
    const tired = { ...fighter, health: fighter.maxHealth * 0.2 }
    const draw = (actor: typeof fighter) =>
      bodyPlan({ ...actor, pose: 'guard', blocking: true }, { seconds: 0.4, progress: 0 })!
    expect(draw(tired).pose).not.toEqual(draw(fighter).pose)
    expect(readyRhythm({ ...fighter, aura: 0 }, {}, 0.4)).toEqual(readyRhythm(fighter, {}, 0.4))
    expect(personalRecovery(tired, 0)).toBe(0)
    expect(personalRecovery(tired, 1)).toBe(1)
    expect(personalRecovery(tired, 0.5)).toBeLessThan(personalRecovery(fighter, 0.5))
  },
)

it('keeps the third hit continuous only with the four-frame relay against immediate guard', () => {
  const state = support('player')
  state.player.x = 47
  function follow(start: FightState) {
    let next = performAttack(advanceKameos(start, {}), 'player', 'light')
    for (let i = 0; i < 30 && !next.impact; i++)
      next = tickFight(next, EMPTY_INPUT, {
        dt: 1 / 60,
        ai: false,
        opponentInput: { ...EMPTY_INPUT, guard: true },
      })
    return next.impact
  }
  expect(follow({ ...state, kameos: undefined })?.blocked).toBe(true)
  expect(follow(state)).toMatchObject({ comboHits: 3, blocked: false })
})
