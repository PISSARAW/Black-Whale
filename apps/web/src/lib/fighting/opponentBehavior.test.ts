import { expect, it } from 'vitest'
import { createFight, beginFight, performMove } from '@black-whale/clash/engine'
import { FIGHTING_ROSTER } from '@black-whale/clash/roster'
import {
  behaviorOf,
  behaviorNames,
  behaviorPlan,
  behaviorSummary,
  expectsLow,
  type Behavior,
} from '@black-whale/clash/opponentBehavior'
import {
  rememberOpponentHabits,
  habitGuardInput,
  repeatedHabit,
} from '@black-whale/clash/opponentHabits'
import { knownOpponentTarget } from '@black-whale/clash/opponentAwareness'
import { moveCounterplayOpponent } from '@black-whale/clash/counterplayOpponent'
import { chooseMovesetAttack } from '@black-whale/clash/movesetAi'
import { privatePvpState } from '@black-whale/clash/pvp/view'
import { EMPTY_INPUT, type FightState } from '@black-whale/clash/types'

function duel(profile: Behavior = 'adaptive') {
  const id = FIGHTING_ROSTER.find((f) => behaviorOf(f.id) === profile)!.id
  const state = beginFight(createFight('bill', id, { mode: 'versus-ai' }))
  state.frame = 116
  state.player.x = 44
  state.opponent.x = 52
  state.opponent.observedHabits = {
    lastFrame: 115,
    seenAttackFrame: null,
    firstSeenAt: 80,
    sightings: [0, 40, 80].map((at) => ({ at, kind: 'low' })),
  }
  return state
}
function blocked(profile: Behavior) {
  const state = duel(profile)
  state.opponent.observedHabits!.exchanges = [90, 112].map((at) => ({
    sequence: at,
    at,
    blocked: true,
    zone: 'torso',
  }))
  return state
}

it('assigns every fighter one of eight reachable profiles', () => {
  const found = new Set(FIGHTING_ROSTER.map((f) => behaviorOf(f.id)))
  expect([...found].sort()).toEqual(Object.keys(behaviorNames).sort())
})
it('can be baited by three regular low attacks even when no new attack is underway', () => {
  const state = duel()
  expect(state.player.attack).toBeNull()
  expect(expectsLow(state)).toBe(true)
  const result = moveCounterplayOpponent({ state, fighter: state.opponent, target: state.player })
  expect(result.crouching).toBe(true)
  expect(result.blocking).toBe(true)
  state.frame = 124
  expect(habitGuardInput(state, state.opponent)).toBeNull()
})
it('revises its prediction on contradictory observations or irregular timing', () => {
  const state = duel()
  const memory = state.opponent.observedHabits!
  memory.sightings = [...memory.sightings, { kind: 'strike', at: 100 }, { kind: 'air', at: 111 }]
  expect(repeatedHabit(state.opponent, 'low')).toBe(false)
  expect(expectsLow(state)).toBe(false)
  memory.sightings = [0, 25, 80].map((at) => ({ at, kind: 'low' }))
  expect(expectsLow(state)).toBe(false)
})
it('never uses forecasts, blindness or an unseen body to predict', () => {
  const state = duel()
  state.forecastSimulation = true
  expect(behaviorPlan(state, 0)).toBeNull()
  expect(expectsLow(state)).toBe(false)
  state.forecastSimulation = false
  state.opponent.parallelEyesClosed = true
  expect(expectsLow(state)).toBe(false)
  state.opponent.parallelEyesClosed = false
  const covered = beginFight(
    createFight('bill', 'gel', { mode: 'versus-ai', environment: { immersive: true } }),
  )
  covered.player.x = 28
  covered.opponent.x = 40
  const attacking = performMove({
    state: covered,
    side: 'player',
    action: 'light',
    input: EMPTY_INPUT,
  })
  attacking.player.crouching = true
  expect(knownOpponentTarget(attacking)).toBeNull()
  expect(rememberOpponentHabits(attacking, attacking.opponent).observedHabits?.sightings).toEqual(
    [],
  )
})
it('starts over on rewind and redacts private CPU memory online', () => {
  const state = duel()
  expect(
    rememberOpponentHabits({ ...state, frame: 0 }, state.opponent).observedHabits?.sightings,
  ).toEqual([])
  expect(privatePvpState(state, 'player').opponent.observedHabits).toBeUndefined()
  expect(state.opponent.observedHabits).toBeDefined()
})
it('keeps bounded, deduplicated feedback on its own blocked contacts', () => {
  const state = duel()
  for (let n = 1; n <= 10; n++) {
    state.impact = {
      attacker: 'opponent',
      sequence: n,
      zone: 'torso',
      blocked: true,
    } as FightState['impact']
    state.frame++
    state.opponent = rememberOpponentHabits(state, state.opponent)
    state.frame++
    state.opponent = rememberOpponentHabits(state, state.opponent)
  }
  expect(state.opponent.observedHabits?.exchanges?.map((e) => e.sequence)).toEqual([
    5, 6, 7, 8, 9, 10,
  ])
  expect(behaviorSummary(state, 'fr')).toContain('6/6')
  expect(behaviorSummary({ ...state, mode: 'versus-local' }, 'en')).toBeNull()
})
it('adapts priorities without bypassing admission and preserves aura at low reserves', () => {
  const state = blocked('cautious')
  state.opponent.aura = 20
  expect(behaviorPlan(state, 0)?.conserve).toBe(true)
  expect(chooseMovesetAttack(state, 0.2, 6)?.auraCost).toBe(0)
  expect(chooseMovesetAttack(state, 0.2, Infinity)).toBeNull()
  expect(behaviorPlan(blocked('adaptive'), 0)?.prefer[0]).toBe('lowLight')
})
it('varies pacing and responses according to the observed exchange', () => {
  const analyst = duel('analyst')
  analyst.frame = 84
  expect(behaviorPlan(analyst, 0)?.wait).toBe(true)
  expect(behaviorPlan(blocked('manipulator'), 0)?.prefer[0]).toBe('throw')
  expect(behaviorPlan(blocked('predator'), 0)?.wait).toBe(true)
  expect(behaviorPlan(blocked('strategist'), 0)?.prefer[0]).toBe('lowLight')
  expect(behaviorPlan(blocked('opportunist'), 0)?.prefer[0]).toBe('standingLight')
  const state = blocked('unpredictable')
  expect(behaviorPlan(state, 0.1)).not.toEqual(behaviorPlan(state, 0.9))
  expect(behaviorPlan(state, 0.1)).toEqual(behaviorPlan(state, 0.1))
})
