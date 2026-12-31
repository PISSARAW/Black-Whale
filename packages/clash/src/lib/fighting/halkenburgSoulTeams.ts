import { reconcileHalkenburgSouls } from './halkenburgSouls'
import { nextTeamIndex } from './teams/next'
import { fightFormat } from './formats'
import { FIGHT_FPS } from './fightClock'
import { controlledSoulKey } from './halkenburgSoulTypes'
import { teamLiving } from './teamTypes'
import type { FightState } from './types'
/** A time/score verdict removes a stock without falsely killing its physical host or mind. */
export function settleSoulTeamVerdict(state: FightState): FightState | null {
  if (!state.halkSoulMinds || !state.teamMatch) return null
  state = reconcileHalkenburgSouls(state)
  const losers = (['player', 'opponent'] as const).filter((side) => state.winner !== side)
  const keys = losers.map((side) => controlledSoulKey(state, side))
  const minds = state.halkSoulMinds!.map((item) =>
    keys.includes(item.mind.key) ? { ...item, eliminated: true } : item,
  )
  const team = structuredClone(state.teamMatch!)
  for (const side of losers) team.seats[side].members[team.seats[side].active].halkSoulAlive = false
  const remaining = (['player', 'opponent'] as const).filter(
    (side) => teamLiving(team.seats[side]) > 0,
  )
  team.winner = remaining.length === 2 ? null : (remaining[0] ?? 'draw')
  return { ...state, halkSoulMinds: minds, teamMatch: team }
}
/** A stock change cannot recreate a dead vessel, replenish a host or erase a transfer chain. */
export function nextSoulTeamRound(state: FightState): FightState | null {
  if (!state.halkSoulLinks?.length || !state.teamMatch) return null
  const team = structuredClone(state.teamMatch)
  for (const side of ['player', 'opponent'] as const) {
    team.seats[side].active = nextTeamIndex(team.seats[side])
    team.seats[side].relay = null
  }
  const format = fightFormat(state.formatId)
  return reconcileHalkenburgSouls({
    ...state,
    teamMatch: team,
    phase: 'ready',
    winner: null,
    matchWinner: null,
    finishReason: null,
    roundNumber: state.roundNumber + 1,
    roundsWon: { player: 1, opponent: 1 },
    hitstop: 0,
    frameAccumulator: 0,
    remainingFrames: format.roundFrames,
    time: format.roundFrames / FIGHT_FPS,
    score: { player: 0, opponent: 0 },
    knockdowns: { player: 0, opponent: 0 },
    previousPositions: undefined,
  })
}

export { teamSoulBodies, syncSoulTeamSeats, interruptSoulTeamRelays } from './soulTeamSeats'
