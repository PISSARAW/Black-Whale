import { protectiveRelay } from './protectiveRelay'
import {
  beginFight,
  createFight,
  nextRound,
  performMove,
  tickFight,
} from '@black-whale/clash/engine'
import { prepareMusseHistory } from '@black-whale/clash/benjaminMusseScenario'
import { teamAssistBlock } from './teams/availability'
import { nextTeamIndex } from '@black-whale/clash/teams/next'
import { carryTeamTerrain } from '@black-whale/clash/teams/terrain'
import { validTeamRoster } from './teams/draft'
import { settleTeamBodyOutcome } from '@black-whale/clash/teamOutcome'
import { nextSoulTeamRound } from '@black-whale/clash/halkenburgSoulTeams'
import { FIXED_STEP } from '@black-whale/clash/fightClock'
import {
  EMPTY_INPUT,
  type FighterId,
  type FightInput,
  type FightSide,
  type FightState,
} from '@black-whale/clash/types'
import { type TeamMatch, type TeamSeat } from '@black-whale/clash/teamTypes'
import { atTeamGate, teamEntry, teamRelayReady } from '@black-whale/clash/teamRelayRules'
import type { FightEnvironment } from '@black-whale/clash/fightEnvironment'

const SIDES = ['player', 'opponent'] as const
const other = (side: FightSide): FightSide => (side === 'player' ? 'opponent' : 'player')
export function createTeamFight(
  rosters: Record<FightSide, FighterId[]>,
  environment?: Partial<FightEnvironment>,
): FightState {
  if (!SIDES.every((side) => validTeamRoster(rosters[side]))) throw Error('INVALID_TEAM')
  const state = createFight(rosters.player[0], rosters.opponent[0], {
    mode: 'versus-local',
    formatId: 'knockout',
    environment,
  })
  const seat = (side: FightSide): TeamSeat => ({
    roster: [...rosters[side]],
    active: 0,
    assistUsed: false,
    relay: null,
    members: rosters[side].map((id) => createFight(id, id, { formatId: 'knockout' })[side]),
  })
  return prepareMusseHistory({
    ...state,
    roundsWon: { player: 1, opponent: 1 },
    teamMatch: { seats: { player: seat('player'), opponent: seat('opponent') }, winner: null },
  })
}
function sync(state: FightState): FightState {
  const previous = state.teamMatch!
  const seat = (side: FightSide): TeamSeat => {
    const stored = previous.seats[side]
    return {
      ...stored,
      relay: stored.relay ? { ...stored.relay } : null,
      members: stored.members.map((member, index) =>
        index === stored.active ? state[side] : member,
      ),
    }
  }
  return {
    ...state,
    teamMatch: { ...previous, seats: { player: seat('player'), opponent: seat('opponent') } },
  }
}
export function requestTeamAssist(state: FightState, side: FightSide, index: number): FightState {
  if (teamAssistBlock(state, side, index)) return state
  const next = sync(state),
    team = next.teamMatch!,
    selected = team.seats[side]
  selected.relay = { leader: selected.active, phase: 'approach', frames: 0 }
  selected.active = index
  selected.assistUsed = true
  return { ...next, [side]: teamEntry(selected.members[index], side), previousPositions: undefined }
}
function approachRelay(state: FightState, side: FightSide) {
  const relay = state.teamMatch!.seats[side].relay!
  if (relay.phase !== 'approach') return
  if (Math.abs(state[side].x - state[other(side)].x) <= 9 || relay.frames >= 120)
    relay.phase = 'strike'
}
function relayDirection(state: FightState, side: FightSide) {
  if (state.teamMatch!.seats[side].relay!.phase === 'approach')
    return Math.sign(state[other(side)].x - state[side].x)
  return side === 'player' ? -1 : 1
}
function relayFrame(
  state: FightState,
  side: FightSide,
): { state: FightState; input: FightInput | null } {
  const seat = state.teamMatch!.seats[side],
    relay = seat.relay
  if (!relay) return { state, input: null }
  if ([state.hitstop, state.parallelFuture, state.catsName, state.gumResuscitation].some(Boolean))
    return { state, input: EMPTY_INPUT }
  relay.frames++
  const cover = protectiveRelay(state, side)
  if (cover) return { state, input: cover }
  approachRelay(state, side)
  if (relay.phase === 'strike') {
    const next = performMove({ state, side, action: 'light', input: EMPTY_INPUT })
    relay.phase = 'retreat'
    return { state: next, input: EMPTY_INPUT }
  }
  if (relay.phase === 'retreat' && atTeamGate(state, side) && teamRelayReady(state, side)) {
    seat.members[seat.active] = state[side]
    seat.active = relay.leader
    seat.relay = null
    return {
      state: {
        ...state,
        [side]: teamEntry(seat.members[seat.active], side),
        previousPositions: undefined,
      },
      input: EMPTY_INPUT,
    }
  }
  const direction = relayDirection(state, side)
  return { state, input: { ...EMPTY_INPUT, left: direction < 0, right: direction > 0 } }
}
export function tickTeamFight(
  state: FightState,
  inputs: Record<FightSide, FightInput>,
  dt: number,
): FightState {
  if (!state.teamMatch || state.phase !== 'fighting' || !Number.isFinite(dt)) return state
  let next = sync(state)
  let budget = next.frameAccumulator + Math.min(0.05, Math.max(0, dt))
  while (budget + 1e-9 >= FIXED_STEP && next.phase === 'fighting') {
    const p1 = relayFrame(next, 'player'),
      p2 = relayFrame(p1.state, 'opponent')
    next = tickFight({ ...p2.state, frameAccumulator: 0 }, p1.input ?? inputs.player, {
      dt: FIXED_STEP,
      opponentInput: p2.input ?? inputs.opponent,
      ai: false,
    })
    next = sync(next)
    budget = Math.max(0, budget - FIXED_STEP)
  }
  return { ...settleTeamRound(next), frameAccumulator: budget }
}
function settleTeamRound(state: FightState): FightState {
  return settleTeamBodyOutcome(state)
}
export function nextTeamRound(state: FightState): FightState {
  if (!state.teamMatch || state.phase !== 'finished' || state.teamMatch.winner) return state
  state = settleTeamBodyOutcome(state)
  if (state.teamMatch!.winner) return state
  const soulRound = nextSoulTeamRound(state)
  if (soulRound) return soulRound
  const team: TeamMatch = structuredClone(state.teamMatch!)
  const bodies = {} as Pick<FightState, 'player' | 'opponent'>
  for (const side of SIDES) {
    const seat = team.seats[side]
    seat.active = nextTeamIndex(seat)
    seat.relay = null
    bodies[side] = seat.members[seat.active]
  }
  const round = nextRound({ ...state, ...bodies, matchWinner: null, teamMatch: team })
  for (const side of SIDES)
    round[side] = {
      ...round[side],
      health: bodies[side].health,
      aura: bodies[side].aura,
      auraExhausted: bodies[side].auraExhausted,
    }
  return sync(
    carryTeamTerrain(state, {
      ...round,
      previousPositions: undefined,
      roundsWon: { player: 1, opponent: 1 },
    }),
  )
}
export const startTeamFight = (state: FightState) => beginFight(state)
