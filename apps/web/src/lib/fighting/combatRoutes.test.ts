import { describe, expect, it } from 'vitest'
import { combatRoute, COMBAT_ROUTES } from '@black-whale/clash/combatRoutes'
import {
  COMBAT_ROUTE_AIR_OPENING_FRAME,
  createCombatRouteFight,
  combatRouteAction,
  combatRouteInput,
  relocatePreparedPaper,
} from '@black-whale/clash/combatRouteFight'
import { tickFight } from '@black-whale/clash/engine'
import { performTrainingAction } from '@black-whale/clash/trainingAction'
import { EMPTY_INPUT, type FightState } from '@black-whale/clash/types'
import { canStartFighterAttack } from '@black-whale/clash/fighterAttacks'
import { moveForSlot } from '@black-whale/clash/movesets'
import {
  combatRouteContactId,
  combatRouteContacts,
  recoveryFinishReady,
  recoveryFinishStep,
  routeHitsBefore,
} from './combatRouteContacts'

function step(state: FightState, guarding: boolean) {
  return tickFight(state, EMPTY_INPUT, {
    dt: 1 / 60,
    ai: false,
    opponentInput: { ...EMPTY_INPUT, guard: guarding },
  })
}
function prepare(id: string, options: { mirrored: boolean; corner: boolean; gap: number }) {
  const route = combatRoute(id)
  let state = createCombatRouteFight(route)
  const facing = options.mirrored ? -1 : 1
  const target = options.corner ? (options.mirrored ? 7 : 93) : 50
  state = {
    ...state,
    ...relocatePreparedPaper(state, { x: target, facing }),
    player: { ...state.player, x: target - facing * options.gap, facing },
    opponent: {
      ...state.opponent,
      x: target,
      facing: facing === 1 ? -1 : 1,
      ...(state.opponent.biohazardRestraint
        ? { biohazardRestraint: { ...state.opponent.biohazardRestraint, x: target } }
        : {}),
    },
  }
  if (route.kind === 'air') {
    state = tickFight(
      state,
      { ...EMPTY_INPUT, jump: true },
      { dt: 1 / 60, opponentInput: EMPTY_INPUT, ai: false },
    )
    for (let i = 1; i < COMBAT_ROUTE_AIR_OPENING_FRAME; i++) state = step(state, false)
  }
  return state
}
function runRoute(id: string, options: { mirrored: boolean; corner: boolean; gap: number }) {
  const route = combatRoute(id)
  let state = prepare(id, options)
  const contacts: Array<{ move: string | undefined; combo: number }> = []
  let index = 0
  let lastImpact = 0
  function attemptMove() {
    const move = moveForSlot(route.fighter, route.moves[index])
    if (
      move &&
      (index === 0 || contacts.length === routeHitsBefore(route, index)) &&
      (!recoveryFinishStep(route, index) || recoveryFinishReady(state)) &&
      canStartFighterAttack(state.player, move.kind, move.id)
    ) {
      const slot = route.moves[index]
      const after = performTrainingAction({
        state,
        side: 'player',
        action: combatRouteAction(slot),
        input: combatRouteInput(slot, state.player.facing),
      })
      if (
        combatRouteContactId(after.player.attack?.moveId) === `${route.fighter}:${slot}` &&
        after.player.attack !== state.player.attack
      )
        index++
      state = after
    }
  }
  for (let tick = 0; tick < 240 && contacts.length < combatRouteContacts(route).length; tick++) {
    attemptMove()
    state = step(state, contacts.length > 0)
    if (state.impact && state.impact.sequence !== lastImpact) {
      const gained = state.impact.sequence - lastImpact
      lastImpact = state.impact.sequence
      if (state.impact.attacker === 'player') {
        if (route.recoveryFinish && index === route.moves.length) return { state, contacts }
        recordContacts(state, gained, contacts)
      }
    }
  }
  return { state, contacts }
}

describe('all forty fighters’ combat routes against guard after the first hit', () => {
  for (const route of COMBAT_ROUTES.filter((entry) => !entry.whiff && !entry.kameo))
    for (const mirrored of [false, true])
      for (const corner of [false, true])
        it.each([4, 6])(`${route.id}, mirrored=${mirrored}, corner=${corner}, gap=%s`, (gap) => {
          const { state, contacts } = runRoute(route.id, { mirrored, corner, gap })
          const expected = combatRouteContacts(route)
          if (route.recoveryFinish) {
            expect(state.impact).toMatchObject({ attacker: 'player', blocked: true })
            expect(combatRouteContactId(state.player.attack?.moveId)).toBe(expected.pop())
          }
          expect(contacts.map((hit) => hit.move)).toEqual(expected)
          expect(contacts.map((hit) => hit.combo)).toEqual(expected.map((_, index) => index + 1))
        })
})

function recordContacts(
  state: FightState,
  gained: number,
  contacts: Array<{ move: string | undefined; combo: number }>,
) {
  if (state.impact!.blocked)
    throw Error(
      `Guard escaped at ${state.frame}: ${JSON.stringify(contacts)}; ${state.player.attack?.moveId}`,
    )
  const total = state.impact!.comboHits ?? 0
  expect(total - contacts.length).toBe(gained)
  for (let combo = total - gained + 1; combo <= total; combo++)
    contacts.push({ move: combatRouteContactId(state.player.attack?.moveId), combo })
}
