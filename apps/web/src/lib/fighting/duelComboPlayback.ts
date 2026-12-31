import { expect } from 'vitest'
import { combatRoute } from '@black-whale/clash/combatRoutes'
import {
  combatRouteAction,
  combatRouteInput,
  createCombatRouteFight,
} from '@black-whale/clash/combatRouteFight'
import { performMove, tickFight } from '@black-whale/clash/engine'
import { canStartFighterAttack } from '@black-whale/clash/fighterAttacks'
import { moveForSlot } from '@black-whale/clash/movesets'
import { recoveryFinishReady, recoveryFinishStep, routeHitsBefore } from './combatRouteContacts'
import { EMPTY_INPUT, type FightState, type MoveSlot } from '@black-whale/clash/types'

export function tick(state: FightState, guard = Boolean(state.impact)) {
  return tickFight(state, EMPTY_INPUT, {
    dt: 1 / 60,
    ai: false,
    opponentInput: { ...EMPTY_INPUT, guard },
  })
}
export function command(state: FightState, slot: MoveSlot) {
  return performMove({
    state,
    side: 'player',
    action: combatRouteAction(slot),
    input: combatRouteInput(slot, state.player.facing),
  })
}
type Playback = { initial?: FightState; steps?: number }
type ContactRule = 'single' | 'authored' | 'recovery'

export function playAuthored(id: string, options?: Playback) {
  return play(id, options, 'authored')
}

export function playWithRecovery(id: string, options?: Playback) {
  return play(id, options, 'recovery')
}

export function play(id: string, options: Playback = {}, rule: ContactRule = 'single') {
  const route = combatRoute(id)
  let state = options.initial ?? createCombatRouteFight(route)
  let spent = 0
  const timings: number[] = []
  for (const [step, slot] of route.moves.slice(0, options.steps ?? route.moves.length).entries()) {
    const move = moveForSlot(route.fighter, slot)!
    const recovery = rule === 'recovery' && recoveryFinishStep(route, step)
    for (let i = 0; i < 120 && !readyForCommand(state, move, recovery); i++) state = tick(state)
    const before = state.player.aura
    const started = state.frame
    state = command(state, slot)
    spent += before - state.player.aura
    expect(state.player.attack?.moveId).toBe(move.id)
    const hits = expectedHits({ route, step, recovery, rule })
    state = waitForHits(state, hits, recovery)
    timings.push(state.frame - started)
  }
  return {
    state,
    spent,
    timings,
    damage: state.opponent.comboDamage,
    distance: Math.abs(state.player.x - state.opponent.x),
  }
}

function readyForCommand(
  state: FightState,
  move: NonNullable<ReturnType<typeof moveForSlot>>,
  recovery: boolean,
): boolean {
  return (
    (!recovery || recoveryFinishReady(state)) &&
    canStartFighterAttack(state.player, move.kind, move.id)
  )
}

function expectedHits({
  route,
  step,
  recovery,
  rule,
}: {
  route: ReturnType<typeof combatRoute>
  step: number
  recovery: boolean
  rule: ContactRule
}) {
  if (recovery) return 1
  return rule === 'authored' ? routeHitsBefore(route, step + 1) : step + 1
}

function waitForHits(state: FightState, hits: number, recovery: boolean) {
  for (let i = 0; i < 120 && state.opponent.comboHits !== hits; i++)
    state = tick(state, !recovery && Boolean(state.impact))
  expect(state.opponent.comboHits).toBe(hits)
  expect(state.impact?.blocked).toBe(false)
  return state
}
