import { attackData, attackTotal } from '@black-whale/clash/frameData'
import { describe, expect, it } from 'vitest'
import { combatRoutesFor, COMBAT_FIGHTERS } from '@black-whale/clash/combatRoutes'
import {
  createCombatRouteFight,
  combatRouteAction,
  combatRouteInput,
} from '@black-whale/clash/combatRouteFight'
import { setTrainingDummy } from '@black-whale/clash/trainingSession'
import { performTrainingAction } from '@black-whale/clash/trainingAction'
import { tickFight } from '@black-whale/clash/engine'
import { EMPTY_INPUT, type FightState } from '@black-whale/clash/types'
import { cancelGrammarFor, hasDuelComboProfile } from '@black-whale/clash/duelComboProfiles'
import { moveForSlot, movesetFor } from '@black-whale/clash/movesets'
import type { FighterId, MoveSlot } from '@black-whale/clash/types'

/**
 * Under the tiered grammar a blocked normal may chain into another normal (a target combo
 * on guard). Pressure still ends at the paid technique, which never cancels on block.
 */
function pressureEnd(fighter: FighterId, heavy: MoveSlot, next: MoveSlot): MoveSlot {
  const blockable = moveForSlot(fighter, heavy)!.cancelOnBlockInto
  if (!cancelGrammarFor(fighter) || !blockable.includes(`${fighter}:${next}`)) return next
  const hatsu = movesetFor(fighter)!.moves.filter(
    (move) => move.category === 'special' && !blockable.includes(move.id),
  )
  const paid = hatsu.find((move) => move.auraCost > 0) ?? hatsu[0]
  // Camilla has no Hatsu command at all: her throw cannot cancel a blocked heavy either.
  return cancelGrammarFor(fighter)!.supers[0] ?? paid?.slot ?? 'throw'
}

function step(state: FightState) {
  return tickFight(state, EMPTY_INPUT, {
    dt: 1 / 60,
    opponentInput: { ...EMPTY_INPUT, guard: true },
    ai: false,
  })
}
function untilContact(state: FightState, sequence = 0) {
  for (let i = 0; i < 80 && (state.impact?.sequence ?? 0) === sequence; i++) state = step(state)
  return state
}
describe.each(COMBAT_FIGHTERS)('%s pressure gives the defender a turn', (fighter) => {
  it('allows only the authored first block cancel, then ends pressure without spending Hatsu aura', () => {
    const route = combatRoutesFor(fighter)[0]
    let state = blockedOpening(fighter, route)
    const heavy = route.moves[1]
    const attack = state.player.attack!
    const duration = attackTotal(attackData(attack.kind, state.player))
    const remaining = duration - attack.frame
    const stun = state.opponent.blockStun
    expectRefusedCancel(state, fighter, route)
    for (let i = 0; i < 50 && (state.hitstop > 0 || state.opponent.blockStun > 0); i++)
      state = step(state)
    expect(state.opponent.blockStun).toBe(0)
    expect(state.player.attack?.moveId ?? null).toBe(
      remaining <= stun ? null : `${fighter}:${heavy}`,
    )
  })
  it('lets a timed parry interrupt the attacker instead of granting a pressure cancel', () => {
    const route = combatRoutesFor(fighter)[0]
    let state = setTrainingDummy(createCombatRouteFight(route), { behavior: 'guard' })
    state = performTrainingAction({ state, side: 'player', action: 'light' })
    state = untilContact(state)
    expect(state.impact?.parried).toBe(true)
    const attempted = performTrainingAction({ state, side: 'player', action: 'heavy' })
    expect(attempted.commandFeedback?.player?.outcome).toBe('refused')
  })
  it('does not cancel a whiffed light into a heavy before recovery', () => {
    const route = combatRoutesFor(fighter)[0]
    const fresh = createCombatRouteFight(route)
    let state = { ...fresh, opponent: { ...fresh.opponent, x: 85 } }
    state = performTrainingAction({ state, side: 'player', action: 'light' })
    state = step(step(state))
    const attempted = performTrainingAction({ state, side: 'player', action: 'heavy' })
    expect(attempted.player.attack?.moveId).toBe(`${fighter}:standingLight`)
    expect(attempted.commandFeedback?.player?.outcome).toBe(
      hasDuelComboProfile(fighter) ? 'buffered' : 'refused',
    )
    state = attempted
    for (let frame = 0; frame < 60; frame++) {
      state = step(state)
      expect(state.player.attack?.kind).not.toBe('heavy')
    }
    expect(state.player.bufferedAttack).toBeNull()
  })
})

function blockedOpening(fighter: FighterId, route: ReturnType<typeof combatRoutesFor>[number]) {
  let state = setTrainingDummy(createCombatRouteFight(route), {
    behavior: route.moves[1] === 'lowHeavy' ? 'crouch-guard' : 'guard',
  })
  for (let i = 0; i < 10; i++) state = step(state)
  state = performTrainingAction({ state, side: 'player', action: 'light' })
  state = untilContact(state)
  expect(state.impact?.parried).toBe(false)
  expect(state.impact?.blocked).toBe(true)
  const heavy = route.moves[1]
  state = performTrainingAction({
    state,
    side: 'player',
    action: combatRouteAction(heavy),
    input: combatRouteInput(heavy, state.player.facing),
  })
  expect(state.player.attack?.moveId).toBe(`${fighter}:${heavy}`)
  state = untilContact(state, state.impact!.sequence)
  expect(state.impact?.blocked).toBe(true)
  return state
}
function expectRefusedCancel(
  state: FightState,
  fighter: FighterId,
  route: ReturnType<typeof combatRoutesFor>[number],
) {
  const heavy = route.moves[1]
  const aura = state.player.aura
  const special = pressureEnd(fighter, heavy, route.moves[2])
  const refused = performTrainingAction({
    state,
    side: 'player',
    action: combatRouteAction(special),
    input: combatRouteInput(special, state.player.facing),
  })
  expect(refused.commandFeedback?.player?.outcome).toBe('refused')
  expect(refused.player.aura).toBe(aura)
  expect(refused.player.attack?.moveId).toBe(`${fighter}:${heavy}`)
}
